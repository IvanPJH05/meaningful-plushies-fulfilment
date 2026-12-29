import { Prisma } from "@prisma/client";
import { getMessaging } from "firebase-admin/messaging";
import { prisma } from "@/src/infrastructure/database/prisma";
import { firebaseApp } from "@/lib/mobile-push-notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function reply(status: number, body: unknown = { ok: false }) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > 4096) return reply(413);
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object") return reply(400);
  try {
    if (typeof input.ticket === "string" && uuid.test(input.ticket)) {
      // The URL is public. Only a fresh, single-use ticket issued inside the
      // database can trigger a send. The caller never supplies the recipients.
      const [row] = await prisma.$queryRaw<{ devices: string[] | null }[]>(Prisma.sql`
        select mp_counter_private.claim_wakeup(${input.ticket}::uuid) as devices
      `);
      if (!Array.isArray(row?.devices)) return reply(403);
      const app = firebaseApp();
      if (!app) return reply(503);
      const messaging = getMessaging(app);
      const data = { action: "refresh_counter" };
      if (!row.devices.length) {
        // Validation only, when testing before the first phone is enrolled.
        await messaging.send({ topic: "mp-counter-validation", data }, true);
      }
      for (let i = 0; i < row.devices.length; i += 500) {
        const batch = await messaging.sendEachForMulticast({
          tokens: row.devices.slice(i, i + 500), data,
          android: { priority: "normal", collapseKey: "mp-counter", ttl: 900000,
            restrictedPackageName: "com.meaningfulplushies.counter.live" },
        });
        if (batch.failureCount) console.warn("Counter wakeup failed for %d device(s)", batch.failureCount);
        if (!batch.successCount) return reply(502);
      }
      return reply(200, { ok: true });
    }
    const session = request.headers.get("x-dashboard-session") || "";
    if (!uuid.test(session)) return reply(401);
    const { action, installation, registration } = input;
    if (!["config", "register", "remove"].includes(action)) return reply(400);
    if (action !== "config" && (typeof installation !== "string" || !uuid.test(installation))) return reply(400);
    if (action === "register" && (typeof registration !== "string" || !/^[A-Za-z0-9_:-]{32,1024}$/.test(registration))) return reply(400);
    const [row] = await prisma.$queryRaw<{ result: unknown }[]>(Prisma.sql`
      select mp_counter_private.configure_phone(${session}::uuid, ${action}::text,
        ${action === "config" ? null : installation}::uuid, ${action === "register" ? registration : null}::text) as result
    `);
    return row?.result ? reply(200, row.result) : reply(401);
  } catch {
    return reply(503);
  }
}
