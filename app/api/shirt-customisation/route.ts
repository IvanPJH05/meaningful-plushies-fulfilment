import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prepareQueuedShirtArtwork } from "@/lib/shirt-queue-artwork";
import { createShirtBatchPdf, shirtTestReference } from "@/lib/shirt-print-batch";
import { mobileServiceClient } from "@/lib/mobile-api";
import { prisma } from "@/src/infrastructure/database/prisma";
import { shirtCharacter, shirtLinkReference } from "@/lib/shirt-link";

export const runtime = "nodejs";
const maxBatch = 54;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const characters = new Set(["tootsie", "dinosaur", "hunnie", "dragon-warrior"]);
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => json({ error }, status);
type ShirtOrderRow = {id:string;character:string;created_at:Date;creator:boolean;username:string|null;creator_name:string|null;order_id:string|null;order_number:string|null;plush_name:string|null;match_count:number;artwork:Uint8Array;link_reference?:string|null};
async function enrichShirtOrders<T extends {id:string}>(rows:T[]) {
  if (!rows.length) return [] as (T & ShirtOrderRow)[];
  const {data,error}=await mobileServiceClient().rpc("vip_shirt_order_details",{p_ids:rows.map(row=>row.id)});
  if(error) throw error;
  const details=new Map((data as (ShirtOrderRow & {submission_id:string})[]).map(row=>[row.submission_id,row]));
  return rows.map(row=>{
    const detail=details.get(row.id);
    if(!detail) throw new Error("Shirt order details missing");
    return {...row,...detail};
  });
}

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
  const invites = await prisma.$queryRaw<{ character: string | null; reference: string | null }[]>(Prisma.sql`
    select character, reference from public.shirt_test_invites where token_hash = ${inviteHash} and expires_at > now()
  `);
  if (!invites.length) return fail("This test link has expired. Ask for a new one.", 403);
  if (invites[0].character && invites[0].character !== character) return fail("Use the character selected for this link.", 400);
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
      insert into public.shirt_test_submissions (id, invite_hash, character, artwork, fulfilment_order_id, order_linked_at)
      select ${id}::uuid, ${inviteHash}, ${character}, ${artwork}, fulfilment_order_id,
        case when fulfilment_order_id is not null then now() end
      from public.shirt_test_invites where token_hash = ${inviteHash}
      on conflict (id) do nothing
    `);
    return inserted === 1 ? 201 : 409;
  });
  if (saved === 403) return fail("This test link has expired. Ask for a new one.", 403);
  if (saved === 429) return fail("This test link has reached its upload limit. Ask for a new one.", 429);
  if (saved === 409) return fail("This submission reference is already in use.", 409);
  return json({ reference: invites[0].reference || shirtTestReference(id) }, saved);
}

export async function GET(request: NextRequest) {
  try {
    if (request.nextUrl.searchParams.get("action") === "link") {
      const invite = request.headers.get("x-shirt-invite") || "";
      if (!/^[a-f0-9]{64}$/.test(invite)) return fail("Open a valid shirt link.", 403);
      const [link] = await prisma.$queryRaw<{ reference: string | null; character: string | null }[]>(Prisma.sql`
        select reference, character from public.shirt_test_invites
        where token_hash = ${hash(invite)} and expires_at > now()
      `);
      return link ? json(link) : fail("This link has expired. Ask for a new one.", 403);
    }
    if (!await hasStaffSession(request)) return fail("Fulfilment sign-in required.", 403);
    if (request.nextUrl.searchParams.get("action") === "orders") {
      const reference = shirtLinkReference(request.nextUrl.searchParams.get("reference"));
      if (!reference) return fail("Enter a valid order number.", 400);
      const rows = await prisma.$queryRaw<{ id: string; orderNumber: string; character: string; plushName: string }[]>(Prisma.sql`
        select id, order_number as "orderNumber", data->>'character' as character, data->>'plushName' as "plushName"
        from public.fulfilment_orders where order_number = ${reference} or id = ${reference}
        order by id limit 101
      `);
      return json({ orders: rows.map(row => ({ ...row, character: shirtCharacter(row.character || "") })) });
    }
    const before = request.nextUrl.searchParams.get("before");
    if (before && !uuid.test(before)) return fail("Invalid page cursor.", 400);
    const rows = await enrichShirtOrders(await prisma.$queryRaw<ShirtOrderRow[]>(Prisma.sql`
      select s.id,s.character,s.created_at,s.invite_hash like 'creator-vip:%' as creator, i.reference as link_reference
      from public.shirt_test_submissions s join public.shirt_test_invites i on i.token_hash=s.invite_hash
      ${before ? Prisma.sql`where (s.created_at,s.id) < (select created_at,id from public.shirt_test_submissions where id = ${before}::uuid)` : Prisma.empty}
      order by s.created_at desc,s.id desc limit 101
    `));
    return json({ submissions: rows.slice(0, 100).map(row => ({
      id: row.id, character: row.character, submittedAt: row.created_at, reference: row.link_reference || shirtTestReference(row.id, row.creator),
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
      const input = await request.json().catch(() => ({}));
      const reference = shirtLinkReference(input.reference);
      if (!reference) return fail("Enter an order number or reference code (up to 60 characters).", 400);
      if (input.mode !== "order" && input.mode !== "reference") return fail("Choose an order or reference link.", 400);
      let character = shirtCharacter(typeof input.character === "string" ? input.character : "");
      let orderId: string | null = null;
      if (input.mode === "order") {
        if (typeof input.orderId !== "string") return fail("Look up the order and choose its plushie.", 400);
        const [order] = await prisma.$queryRaw<{ id: string; character: string }[]>(Prisma.sql`
          select id,data->>'character' as character from public.fulfilment_orders
          where id=${input.orderId} and (order_number=${reference} or id=${reference})
        `);
        if (!order) return fail("The selected plushie does not match this order.", 400);
        character = shirtCharacter(order.character || "");
        orderId = order.id;
      }
      if (!character) return fail("Choose a supported plushie character.", 400);
      const invite = randomBytes(32).toString("hex");
      await prisma.$executeRaw(Prisma.sql`
        insert into public.shirt_test_invites (token_hash,reference,character,fulfilment_order_id)
        values (${hash(invite)},${reference},${character},${orderId})
      `);
      const storefront = process.env.VERCEL_ENV === "production" ? "https://meaningfulplushies.com/apps/closer/shirt-test" : null;
      return json({ invite, storefront }, 201);
    }
    if (action !== "print") return fail("Unknown shirt action.", 400);
    const { ids, paper } = await request.json();
    if ((paper !== "A4" && paper !== "A1") || !Array.isArray(ids) || ids.length < 1 || ids.length > maxBatch ||
      !ids.every(id => typeof id === "string" && uuid.test(id)) || new Set(ids).size !== ids.length) {
      return fail("Choose A4 or A1 and select between 1 and 54 different designs.", 400);
    }
    const rows = await enrichShirtOrders(await prisma.$queryRaw<ShirtOrderRow[]>(Prisma.sql`
      select s.id,s.character,s.created_at,s.invite_hash like 'creator-vip:%' as creator,s.artwork,i.reference as link_reference
      from public.shirt_test_submissions s join public.shirt_test_invites i on i.token_hash=s.invite_hash
      where s.id in (${Prisma.join(ids.map(id => Prisma.sql`${id}::uuid`))})
    `));
    const byId = new Map(rows.map(row => [row.id, row]));
    if (ids.some(id => !byId.has(id))) return fail("One or more designs could not be found.", 404);
    if(rows.some(row=>row.creator&&!row.order_id))return fail("A selected VIP shirt has no verified order link. Confirm its order before printing.",409);
    const pdf = await createShirtBatchPdf(ids.map(id => ({...byId.get(id)!,reference:byId.get(id)!.link_reference||undefined,orderNumber:byId.get(id)!.order_number||undefined})), paper);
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
