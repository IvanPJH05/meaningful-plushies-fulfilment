import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prepareQueuedShirtArtwork } from "@/lib/shirt-queue-artwork";
import { createShirtBatchPdf, shirtTestReference } from "@/lib/shirt-print-batch";
import { prisma } from "@/src/infrastructure/database/prisma";

export const runtime = "nodejs";
const maxBatch = 54;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const characters = new Set(["tootsie", "dinosaur", "hunnie", "dragon-warrior"]);
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => json({ error }, status);
type ShirtOrderRow = {id:string;character:string;created_at:Date;creator:boolean;username:string|null;creator_name:string|null;order_id:string|null;order_number:string|null;plush_name:string|null;match_count:number;artwork:Uint8Array};
const linkedColumns=Prisma.sql`s.id,s.character,s.created_at,s.invite_hash like 'creator-vip:%' as creator,
 v.username,v.name as creator_name,o.id as order_id,o.order_number,o.data->>'plushName' as plush_name,
 case when s.fulfilment_order_id is null and v.id is not null then
 (select count(*)::int from internal.vip_shirt_order_candidates(s.id)) else 0 end as match_count`;
const linkedJoins=Prisma.sql`left join public.creator_vip_invites v on s.id=v.id and s.invite_hash='creator-vip:'||v.id::text
 left join public.fulfilment_orders o on o.id=s.fulfilment_order_id`;

async function hasStaffSession(request: NextRequest) {
  const token = request.headers.get("x-dashboard-session") || "";
  if (!uuid.test(token)) return false;
  const rows = await prisma.$queryRaw<{ allowed: boolean }[]>(Prisma.sql`
    select exists (
      select 1 from public.dashboard_sessions as session
      join public.dashboard_accounts as account on account.id = session.account_id
      where session.token = ${token}::uuid and session.expires_at > now()
        and account.active and account.role in ('admin', 'staff')
    ) as allowed
  `);
  return rows[0]?.allowed === true;
}

async function receiveDesign(request: NextRequest) {
  const invite = request.headers.get("x-shirt-invite") || "";
  if (!/^[a-f0-9]{64}$/.test(invite)) return fail("Open a valid shirt test link to submit.", 403);
  const inviteHash = hash(invite);
  const id = request.nextUrl.searchParams.get("id") || "";
  const character = request.nextUrl.searchParams.get("character") || "";
  if (!uuid.test(id) || !characters.has(character)) return fail("Invalid submission.", 400);
  const invites = await prisma.$queryRaw<{ expires_at: Date }[]>(Prisma.sql`
    select expires_at from public.shirt_test_invites where token_hash = ${inviteHash} and expires_at > now()
  `);
  if (!invites.length) return fail("This test link has expired. Ask for a new one.", 403);
  const prepared = await prepareQueuedShirtArtwork(request, "jpeg");
  if ("error" in prepared) return fail(prepared.error, prepared.status);
  const { artwork } = prepared;
  const saved = await prisma.$transaction(async tx => {
    const valid = await tx.$queryRaw<{ expires_at: Date }[]>(Prisma.sql`
      select expires_at from public.shirt_test_invites where token_hash = ${inviteHash}
      and expires_at > now() for update
    `);
    if (!valid.length) return 403;
    const [existing] = await tx.$queryRaw<{ invite_hash: string }[]>(Prisma.sql`
      select invite_hash from public.shirt_test_submissions where id = ${id}::uuid
    `);
    if (existing) return existing.invite_hash === inviteHash ? 200 : 409;
    const [count] = await tx.$queryRaw<{ total: number }[]>(Prisma.sql`
      select count(*)::int as total from public.shirt_test_submissions where invite_hash = ${inviteHash}
    `);
    if (count.total >= 100) return 429;
    const inserted = await tx.$executeRaw(Prisma.sql`
      insert into public.shirt_test_submissions (id, invite_hash, character, artwork)
      values (${id}::uuid, ${inviteHash}, ${character}, ${artwork}) on conflict (id) do nothing
    `);
    return inserted === 1 ? 201 : 409;
  });
  if (saved === 403) return fail("This test link has expired. Ask for a new one.", 403);
  if (saved === 429) return fail("This test link has reached its upload limit. Ask for a new one.", 429);
  if (saved === 409) return fail("This submission reference is already in use.", 409);
  return json({ reference: shirtTestReference(id) }, saved);
}

export async function GET(request: NextRequest) {
  try {
    if (!await hasStaffSession(request)) return fail("Fulfilment sign-in required.", 403);
    const before = request.nextUrl.searchParams.get("before");
    if (before && !uuid.test(before)) return fail("Invalid page cursor.", 400);
    await prisma.$queryRaw(Prisma.sql`select public.refresh_vip_shirt_order_links()`);
    const rows = await prisma.$queryRaw<ShirtOrderRow[]>(Prisma.sql`
      select ${linkedColumns} from public.shirt_test_submissions s ${linkedJoins}
      ${before ? Prisma.sql`where (s.created_at,s.id) < (select created_at,id from public.shirt_test_submissions where id = ${before}::uuid)` : Prisma.empty}
      order by s.created_at desc,s.id desc limit 101
    `);
    return json({ submissions: rows.slice(0, 100).map(row => ({
      id: row.id, character: row.character, submittedAt: row.created_at, reference: shirtTestReference(row.id, row.creator),
      orderId:row.order_id||"",orderNumber:row.order_number||"",plushName:row.plush_name||"",
      creatorName:row.creator_name||"",creatorUsername:row.username||"",
      linkStatus:row.order_id?"linked":row.creator?(row.match_count>0||!row.username?"review":"awaiting_order"):"test",
    })), next: rows.length > 100 ? rows[99].id : null });
  } catch (error) {
    console.error("Could not read shirt test queue", error);
    return fail("The shirt queue could not be loaded.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const action = request.nextUrl.searchParams.get("action");
    if (action === "submit") return await receiveDesign(request);
    if (!await hasStaffSession(request)) return fail("Fulfilment sign-in required.", 403);
    if (action === "invite") {
      const invite = randomBytes(32).toString("hex");
      await prisma.$executeRaw(Prisma.sql`insert into public.shirt_test_invites (token_hash) values (${hash(invite)})`);
      const storefront = process.env.VERCEL_ENV === "production" ? "https://meaningfulplushies.com/apps/closer/shirt-test" : null;
      return json({ invite, storefront }, 201);
    }
    if (action !== "print") return fail("Unknown shirt action.", 400);
    const { ids, paper } = await request.json();
    if ((paper !== "A4" && paper !== "A1") || !Array.isArray(ids) || ids.length < 1 || ids.length > maxBatch ||
      !ids.every(id => typeof id === "string" && uuid.test(id)) || new Set(ids).size !== ids.length) {
      return fail("Choose A4 or A1 and select between 1 and 54 different designs.", 400);
    }
    await prisma.$queryRaw(Prisma.sql`select public.refresh_vip_shirt_order_links()`);
    const rows = await prisma.$queryRaw<ShirtOrderRow[]>(Prisma.sql`
      select ${linkedColumns},s.artwork from public.shirt_test_submissions s ${linkedJoins}
      where s.id in (${Prisma.join(ids.map(id => Prisma.sql`${id}::uuid`))})
    `);
    const byId = new Map(rows.map(row => [row.id, row]));
    if (ids.some(id => !byId.has(id))) return fail("One or more designs could not be found.", 404);
    if(rows.some(row=>row.creator&&!row.order_id))return fail("A selected VIP shirt has no verified order link. Confirm its order before printing.",409);
    const pdf = await createShirtBatchPdf(ids.map(id => ({...byId.get(id)!,orderNumber:byId.get(id)!.order_number||undefined})), paper);
    if (pdf.length > 4_000_000) return fail("The print file is too large. Select fewer designs and try again.", 413);
    return new NextResponse(Uint8Array.from(pdf), { headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="shirt-tests-${paper}.pdf"`,
      "Cache-Control": "no-store",
    } });
  } catch (error) {
    console.error("Shirt customisation action failed", error);
    return fail("Could not complete this action. Try again.", 500);
  }
}
