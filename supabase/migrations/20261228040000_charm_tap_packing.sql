-- A pending tap is not a programmed inventory card. A retry with the same
-- item and chip must write the same URL, even after a lost network response.
create table public.packing_charm_writes (
  order_id text not null,
  chip_hash text not null,
  card_id bigint not null unique default nextval('public.nfc_cards_id_seq'),
  public_token text not null unique default replace(gen_random_uuid()::text,'-',''),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  primary key(order_id,chip_hash)
);
alter table public.packing_charm_writes enable row level security;
revoke all on public.packing_charm_writes from public,anon,authenticated;
grant select,insert,update on public.packing_charm_writes to service_role;
create unique index packing_charm_verified_chip on public.packing_charm_writes(chip_hash) where verified_at is not null;

create function public.packing_charm_tap(
  p_actor uuid,p_order text,p_barcode text,p_chip text,p_verified_card bigint default null
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare
  o public.fulfilment_orders; item public.production_items; tap public.packing_charm_writes;
  batch uuid; stock uuid; staff text; assigned bigint; target text;
begin
  perform public.bc_v2_require_staff(p_actor);
  if p_chip is null or p_chip !~ '^[a-f0-9]{64}$' then raise exception 'Tap the charm again.'; end if;
  select batch_id into batch from public.production_items where order_id=p_order;
  perform 1 from public.production_batches where id=batch for update;
  select * into item from public.production_items where order_id=p_order for update;
  select * into o from public.fulfilment_orders where id=p_order for update;
  if not found or not internal.production_scan_matches(o,p_barcode) then raise exception 'Scan the individual charm packing slip.'; end if;
  if coalesce(o.data->>'productType','') not in ('plush_charm','snowy_charm')
     and concat_ws(' ',o.data->>'product',o.data->>'remark') !~* '\mplush\s*charms?\M'
    then raise exception 'Only plush charms can use tap to write.'; end if;
  if o.status not in ('new_order','sent_for_sewing') or item.stage in ('packed','collected','delivered')
     or item.issue<>'' or item.carried_issue<>'' or item.disposition<>'active'
    then raise exception 'Check the order status before writing this charm.'; end if;
  target:=internal.nfc_destination(o.data);
  if target is null or target !~ '^https://(www\.)?meaningfulplushies\.com/apps/closer/?\?'
     or target !~ '[?&]certificate=[0-9]{8}(&|$)' or target !~ '[?&]key=[^&]+'
    then raise exception 'This charm needs a valid Our Link. Check its order details.'; end if;
  if exists(select 1 from public.fulfilment_orders where id<>o.id and internal.nfc_destination(data)=target)
    then raise exception 'Another order shares this Our Link. Check both items.'; end if;

  select id into assigned from public.nfc_cards where order_id=p_order and status='assigned';
  select * into tap from public.packing_charm_writes where order_id=p_order and chip_hash=p_chip for update;
  if assigned is not null and assigned is distinct from tap.card_id then
    raise exception 'This order already has a card. Tap its original charm or ask an administrator.';
  end if;
  if exists(select 1 from public.packing_charm_writes where chip_hash=p_chip and verified_at is not null and order_id<>p_order)
     or (tap.verified_at is not null and assigned is null)
    then raise exception 'This card was already used. Use a blank charm.'; end if;
  if p_verified_card is null then
    if tap.card_id is null then
      insert into public.packing_charm_writes(order_id,chip_hash) values(p_order,p_chip) returning * into tap;
    end if;
    return jsonb_build_object('cardId',tap.card_id,'token',tap.public_token);
  end if;
  if tap.card_id is distinct from p_verified_card then raise exception 'Card changed. Tap the same charm again.'; end if;

  if tap.verified_at is null then
    -- Group verified cards for inventory. Never publish an available card
    -- between writing, programming and pairing.
    perform pg_advisory_xact_lock(183522, 1);
    select id into stock from public.nfc_card_batches
      where created_by='Plush Charm scanner' and quantity<1000 order by number desc limit 1 for update;
    if stock is null then
      insert into public.nfc_card_batches(id,quantity,created_by)
        values(gen_random_uuid(),1,'Plush Charm scanner') returning id into stock;
    else
      update public.nfc_card_batches set quantity=quantity+1 where id=stock;
    end if;
    insert into public.nfc_cards(id,batch_id,public_token) values(tap.card_id,stock,tap.public_token);
    select display_name into staff from public.dashboard_accounts where id=p_actor;
    perform public.mutate_nfc_card('programmed',tap.card_id,null,coalesce(staff,'Packing station'),'Plush Charm verified by reader');
    update public.packing_charm_writes set verified_at=now() where card_id=tap.card_id;
  end if;
  perform public.packing_station_pair(p_actor,p_order,p_barcode,'NFC-'||tap.card_id,null);
  return jsonb_build_object('cardId',tap.card_id,'paired',true);
end;
$$;
revoke all on function public.packing_charm_tap(uuid,text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.packing_charm_tap(uuid,text,text,text,bigint) to service_role;
