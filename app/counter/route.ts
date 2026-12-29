import { Prisma } from "@prisma/client";
import { prisma } from "@/src/infrastructure/database/prisma";
import { display } from "./display";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function GET() {
  return new Response(display, { headers: {
    ...headers,
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  } });
}

type Counts = { total: number; today: number; month: number; since: string | null; checked: string };

function locked() {
  return Response.json({ error: "Admin sign-in required." }, { status: 401, headers });
}

export async function POST(request: Request) {
  const token = request.headers.get("x-dashboard-session") ?? "";
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) return locked();

  try {
    // This database function validates the active admin session before it
    // reads fulfilment. The application role has no direct access to orders.
    const [result] = await prisma.$queryRaw<{ counts: Counts | null }[]>(Prisma.sql`
      SELECT mp_counter_private.totals(${token}::uuid) AS counts
    `);
    if (!result?.counts) return locked();
    return Response.json(result.counts, { headers });
  } catch {
    return Response.json({ error: "Counter temporarily unavailable." }, { status: 503, headers });
  }
}
