-- One record per split PDF page. Never trust a barcode supplied by a scanner
-- or browser as the expected value for that very same check.
create table public.shipping_label_pages (
  content_hash text primary key check (content_hash ~ '^[a-f0-9]{64}$'),
  source text not null check (source in ('jnt','tiktok')),
  reference text not null check (reference ~ '^[0-9]{3,30}$'),
  tracking text check (tracking ~ '^(632[0-9]{9}|680[0-9]{12})$')
);
alter table public.shipping_label_pages enable row level security;
revoke all on public.shipping_label_pages from public, anon, authenticated;
grant select, insert, update on public.shipping_label_pages to service_role;

-- Shared by Daily Production, legacy batches and single-order pairing.
-- The label and tracking are committed together, even for older clients.
create function public.sync_shipping_label_tracking() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  url text := nullif(btrim(new.data->>'shippingLabelUrl'),'');
  previous_url text;
  previous_code text;
  code text := nullif(btrim(new.data->>'trackingNumber'),'');
  carrier text := nullif(btrim(new.data->>'courier'),'');
  page public.shipping_label_pages;
begin
  if url is null then return new; end if;
  if tg_op = 'UPDATE' then
    previous_url := nullif(btrim(old.data->>'shippingLabelUrl'),'');
    previous_code := nullif(btrim(old.data->>'trackingNumber'),'');
    if url = previous_url then
      -- A Shopify refresh or a cached edit can omit logistics fields.
      if previous_code is not null and code is null then
        new.data := new.data || jsonb_build_object('trackingNumber',previous_code,
          'courier',coalesce(nullif(old.data->>'courier',''),carrier,''));
        return new;
      end if;
      if code is not distinct from previous_code and new.order_number = old.order_number and code is not null then
        return new;
      end if;
    end if;
  end if;
  select * into page from public.shipping_label_pages
    where content_hash = substring(url from '/media-assets/([a-f0-9]{64})/original$');
  if found then
    if page.source is distinct from new.data->>'shippingLabelSource'
       or (page.source = 'jnt' and (new.data->>'salesChannel' = 'tiktok' or new.order_number is distinct from page.reference))
       or (page.source = 'tiktok' and (new.data->>'salesChannel' is distinct from 'tiktok'
         or substring(new.order_number from '[0-9]+$') is distinct from page.reference)) then
      raise exception 'This PDF belongs to a different order. Check the label for %.', new.order_number;
    end if;
    if page.tracking is not null then
      if (code is not null and regexp_replace(code,'[[:space:]-]','','g') <> page.tracking)
         or (previous_code is not null and regexp_replace(previous_code,'[[:space:]-]','','g') <> page.tracking) then
        raise exception 'Tracking conflict for %. Check the original waybill before replacing it.', new.order_number;
      end if;
      code := page.tracking;
      carrier := coalesce(carrier,'J&T');
    end if;
  end if;
  -- Leave historical rows alone on unrelated edits.
  if url = previous_url and code is null and page.tracking is null then return new; end if;
  if code is null or regexp_replace(upper(code),'[[:space:]-]','','g') !~ '^[A-Z0-9]{6,40}$' then
    raise exception 'No verified tracking number for %. Check the waybill and save tracking before pairing.', new.order_number;
  end if;
  new.data := new.data || jsonb_build_object('trackingNumber',code,'courier',coalesce(carrier,''));
  return new;
end;
$$;
revoke all on function public.sync_shipping_label_tracking() from public, anon, authenticated;
create trigger ensure_label_tracking before insert or update of data on public.fulfilment_orders
for each row execute function public.sync_shipping_label_tracking();

-- Preserve the deployed checklist's versioning and handoff rules. Only change
-- the print/close gate, including for a staff member with an older tab open.
do $$
declare
  definition text := pg_get_functiondef('public.production_checklist(uuid,uuid,text,text)'::regprocedure);
  original text := $old$bool_and(nullif(btrim(o.data->>'shippingLabelUrl'),'') is not null)$old$;
  replacement text := $new$bool_and(nullif(btrim(o.data->>'shippingLabelUrl'),'') is not null and
    regexp_replace(upper(coalesce(o.data->>'trackingNumber','')),'[[:space:]-]','','g') ~ '^[A-Z0-9]{6,40}$')$new$;
begin
  if strpos(definition,original)=0 then raise exception 'Check production_checklist definition before upgrading'; end if;
  execute replace(replace(definition,original,replacement),'Attach every shipping label before printing or closing.',
    'Attach every shipping label and verify tracking before printing or closing.');
end;
$$;
