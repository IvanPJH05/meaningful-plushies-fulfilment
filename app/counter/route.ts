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

type Counts = { total: number; today: number; month: number; since: string | null; checked: Date };

// The projection is updated by fulfilment and omits the original media payloads.
// Each numbered part is a separate plushie. Older imports can contain an
// unnumbered copy alongside the numbered set. Don't add both representations.
// Bank-transfer orders may record a positive subtotal and a zero Shopify total.
// Match the creator programme by code, including claims charged shipping only.
const sales = Prisma.sql`
WITH sample_codes AS (
  SELECT upper(btrim(sample_code)) AS code FROM public.creator_free_samples
  UNION SELECT upper(btrim(sample_code)) FROM public.marketing_ugc_samples
  UNION SELECT upper(btrim(discount_code)) FROM public.creator_profiles
  UNION SELECT 'FREE-' || upper(btrim(discount_code)) FROM public.creator_profiles
    WHERE btrim(discount_code) <> '' AND upper(btrim(discount_code)) NOT LIKE 'FREE-%'
), samples AS (
  SELECT ltrim(btrim(order_number), '#') AS num FROM public.creator_free_samples
  UNION SELECT ltrim(btrim(order_number), '#') FROM public.marketing_ugc_samples
), items AS (
  SELECT id, status, order_date, data, data->>'salesChannel' AS channel,
         coalesce(nullif(ltrim(btrim(order_number), '#'), ''), id) AS num,
         nullif(btrim(data->>'setIndicator'), '') AS part,
         upper(coalesce(data->>'tikTokShopStatus', '')) AS shop_status,
         coalesce(nullif(data->>'totalAmount', '')::numeric, 0) AS total,
         coalesce(nullif(data->>'subtotalAmount', '')::numeric, 0) AS subtotal,
         coalesce(nullif(data->>'refundedAmount', '')::numeric, 0) AS refunded
  FROM public.fulfilment_order_summaries
), indexed AS (
  SELECT *, bool_or(part IS NOT NULL) OVER (PARTITION BY channel, num) AS has_set
  FROM items
), sales AS (
  SELECT (order_date AT TIME ZONE 'Asia/Kuala_Lumpur')::date AS day,
         CASE WHEN part IS NULL AND (data->>'quantity') ~ '^[0-9]{1,6}$'
              THEN (data->>'quantity')::int ELSE 1 END AS units
  FROM indexed
  WHERE (part IS NOT NULL OR NOT has_set)
    AND lower(status) NOT IN ('cancelled','canceled','refunded','returned','unpaid','voided','test','draft')
    AND (lower(status) <> 'issue' OR shop_status IN ('COMPLETED','DELIVERED'))
    AND shop_status NOT IN ('CANCELLED','CANCELED','RETURNED','REFUNDED','UNPAID','ON_HOLD','IN_CANCEL')
    AND lower(coalesce(data->>'productType','')) NOT IN ('plush_charm','snowy_charm')
    AND concat_ws(' ', data->>'product', data->>'remark') !~* 'plush[[:space:]]*charms?'
    AND (data->>'product' ILIKE '%plushie%' OR data->>'productType' LIKE '%plushie'
         OR (data->>'product' ILIKE 'CHANGE TO %' AND coalesce(data->>'character','') <> ''))
    AND (subtotal > 0 OR (total > 0 AND nullif(data->>'subtotalAmount','') IS NULL))
    AND (total > 0 OR (channel = 'shopify' AND lower(data->>'paymentProcessor') IN ('bank transfer', 'cod', 'manual','cash on delivery')))
    AND (refunded <= 0 OR refunded < coalesce(nullif(total, 0), subtotal))
    AND coalesce(data->>'creatorFreeOrder','false') <> 'true'
    AND coalesce(data->>'influencerOrder','false') <> 'true'
    AND num NOT IN (SELECT num FROM samples WHERE num <> '')
    AND coalesce(upper(btrim(data->>'discountCodeUsed')), '') NOT IN (SELECT code FROM sample_codes WHERE code <> '')
    AND NOT (ARRAY(SELECT upper(btrim(c)) FROM jsonb_array_elements_text(
         CASE WHEN jsonb_typeof(data->'discountCodes') = 'array' THEN data->'discountCodes' ELSE '[]'::jsonb END
       ) AS c) && ARRAY(SELECT code FROM sample_codes WHERE code <> ''))
), clock AS (
  SELECT (now() AT TIME ZONE 'Asia/Kuala_Lumpur')::date AS today
)
SELECT coalesce(sum(units),0)::int AS total,
       coalesce(sum(units) FILTER (WHERE day = clock.today),0)::int AS today,
       coalesce(sum(units) FILTER (WHERE day BETWEEN date_trunc('month',clock.today)::date AND clock.today),0)::int AS month,
       min(day)::text AS since, now() AS checked
FROM sales CROSS JOIN clock WHERE day <= clock.today`;

function locked() {
  return Response.json({ error: "Admin sign-in required." }, { status: 401, headers });
}

export async function POST(request: Request) {
  const token = request.headers.get("x-dashboard-session") ?? "";
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) return locked();

  try {
    const [session] = await prisma.$queryRaw<{ allowed: boolean }[]>(Prisma.sql`
      SELECT public.dashboard_is_admin(${token}::uuid) AS allowed
    `);
    if (session?.allowed !== true) return locked();
    const [counts] = await prisma.$queryRaw<Counts[]>(sales);
    if (!counts) throw new Error("Missing count");
    return Response.json(counts, { headers });
  } catch {
    return Response.json({ error: "Counter temporarily unavailable." }, { status: 503, headers });
  }
}
