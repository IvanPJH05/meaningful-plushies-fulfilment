-- Keep the aggregate outside the Data API. The dashboard server can execute
-- exactly this routine, without any additional access to customer records.
CREATE SCHEMA mp_counter_private;
REVOKE ALL ON SCHEMA mp_counter_private FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION mp_counter_private.totals(p_session uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE STRICT SECURITY DEFINER
SET search_path = ''
AS $counter$
DECLARE
  snapshot jsonb;
BEGIN
  IF public.dashboard_is_admin(p_session) IS NOT TRUE THEN
    RETURN NULL;
  END IF;

  -- The fulfilment projection omits media payloads. Numbered pieces supersede
  -- unnumbered copies of the same set. Bank transfers may have a positive
  -- subtotal and zero checkout total. Registered samples can include postage.
  SELECT to_jsonb(counts) INTO snapshot FROM (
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
    FROM sales CROSS JOIN clock WHERE day <= clock.today
  ) AS counts;
  RETURN snapshot;
END
$counter$;

REVOKE ALL ON FUNCTION mp_counter_private.totals(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA mp_counter_private TO crm_app;
GRANT EXECUTE ON FUNCTION mp_counter_private.totals(uuid) TO crm_app;
