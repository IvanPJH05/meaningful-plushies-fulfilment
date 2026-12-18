-- Explicit staff-only completion for the optional-camera desktop workflow.
-- Recorded sessions continue through packing_station_complete and saved-video gates.
create function public.packing_station_finish_without_video(p_actor uuid,p_order text,p_barcode text,p_card text,p_tracking text) returns void
language plpgsql security invoker set search_path='' as $$
declare o public.fulfilment_orders; batch uuid; paired_order text; paired_status text; current_tracking text;
begin
 perform public.bc_v2_require_staff(p_actor);
 select batch_id into batch from public.production_items where order_id=p_order;
 perform 1 from public.production_batches where id=batch for update;
 perform 1 from public.production_items where order_id=p_order for update;
 select * into o from public.fulfilment_orders where id=p_order for update;
 if not found or not internal.production_scan_matches(o,p_barcode) then raise exception 'Scan this order barcode.';end if;
 current_tracking:=regexp_replace(upper(coalesce(o.data->>'trackingNumber','')),'[[:space:]-]','','g');
 if p_tracking is null or p_tracking !~ '^[A-Z0-9]{6,40}$' or current_tracking='' or current_tracking is distinct from p_tracking then
   raise exception 'The shipping-label barcode does not match this order. Scan the correct shipping label.';
 end if;
 if p_card ~ '^NFC-[0-9]{6,12}$' then
   select order_id,status into paired_order,paired_status from public.nfc_cards where id=substring(p_card from 5)::bigint for update;
   if paired_order is distinct from p_order or paired_status is distinct from 'assigned' then raise exception 'The NFC card no longer matches this order. Scan the order and card again.';end if;
 elsif p_card ~ '^[0-9]{6}$' then
   select order_ref,status into paired_order,paired_status from public.bc_v2_certificates where code=p_card and item_key=p_order for update;
   if paired_order is distinct from p_order or paired_status is distinct from 'active' then raise exception 'The ID card no longer matches this order. Scan the order and card again.';end if;
 else raise exception 'Scan a valid NFC card barcode.';end if;
 perform public.production_scanner_pack(p_actor,p_order,p_barcode);
end;
$$;
revoke all on function public.packing_station_finish_without_video(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.packing_station_finish_without_video(uuid,text,text,text,text) to service_role;
