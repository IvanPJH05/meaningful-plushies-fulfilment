-- One checklist per daily batch. A label upload must not invalidate a voice ZIP.
alter table public.production_batches add column if not exists preparation jsonb not null default '{}';

create or replace function public.production_checklist(
  p_actor uuid, p_batch uuid, p_action text, p_expected text
) returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  saved jsonb;
  fingerprints jsonb;
  versions jsonb;
  ready boolean;
  blocked boolean;
  job text;
  v record;
begin
  perform public.bc_v2_require_staff(p_actor);
  select preparation into saved from public.production_batches where id=p_batch for update;
  if not found then raise exception 'Batch not found.'; end if;

  -- Serialise confirmations and closure with label pairing, deferrals and edits.
  perform 1 from public.production_items i join public.fulfilment_orders o on o.id=i.order_id
    where i.batch_id=p_batch and i.disposition='active' order by i.order_id for update of i,o;
  select jsonb_object_agg(i.id,i.version),
    bool_and(nullif(btrim(o.data->>'shippingLabelUrl'),'') is not null),
    bool_or(i.issue<>'' or i.stage not in ('received','labels_printed')),
    jsonb_build_object(
      'voice',md5(string_agg(md5(jsonb_build_array(i.id,i.order_id,o.order_number,o.data->>'character',
        o.data->>'salesChannel',o.data->>'customisationSessionId',o.data->>'meaningfulMessage',
        o.data->>'tikTokFileDataUrl')::text),'' order by i.order_id)),
      'tags',md5(string_agg(md5(jsonb_build_array(i.id,i.order_id,o.order_number,o.data->>'character',
        o.data->>'product',o.data->>'productType',o.data->>'remark',o.data->>'setIndicator')::text),'' order by i.order_id)),
      'packing',md5(string_agg(md5(jsonb_build_array(i.id,i.order_id,o.order_number,
        o.data - array['updatedAt','statusHistory','status','meaningfulMessage','tikTokFileDataUrl'])::text),'' order by i.order_id))
    )
  into versions,ready,blocked,fingerprints
  from public.production_items i join public.fulfilment_orders o on o.id=i.order_id
  where i.batch_id=p_batch and i.disposition='active';

  if versions is null or saved ? 'closed' then raise exception 'This batch is no longer open. Refresh batches.'; end if;
  if p_action='read' then
    return jsonb_build_object('current',fingerprints,'saved',saved,'versions',versions);
  end if;
  if p_action in ('packing','close') and not ready then
    raise exception 'Attach every shipping label before printing or closing.';
  end if;
  if p_action in ('voice','tags','packing') then
    if p_expected is distinct from (fingerprints->>p_action) then
      raise exception 'Orders changed. Refresh and repeat this task.';
    end if;
    update public.production_batches set preparation=saved||jsonb_build_object(p_action,p_expected) where id=p_batch;
  elsif p_action='close' then
    if blocked then raise exception 'Review outstanding issues before closing this batch.'; end if;
    foreach job in array array['voice','tags','packing'] loop
      if (saved->>job) is distinct from (fingerprints->>job) then
        raise exception 'The checklist is incomplete or orders changed. Refresh before closing.';
      end if;
    end loop;
    if p_expected is distinct from (fingerprints->>'packing') then raise exception 'Refresh before closing this batch.'; end if;
    -- Keep both production transitions together. No partial handoff on failure.
    if exists(select 1 from public.production_items where batch_id=p_batch and disposition='active' and stage='received') then
      perform public.production_prepare_labels(p_actor,p_batch,'printed',jsonb_build_object('versions',versions));
    end if;
    for v in select id,version from public.production_items where batch_id=p_batch and disposition='active' order by order_id loop
      perform public.production_record_step(p_actor,v.id,v.version,'at_tailor','Batch checklist completed and closed manually.');
    end loop;
    update public.production_batches set preparation=saved||jsonb_build_object('closed',now(),'closedBy',p_actor) where id=p_batch;
  else
    raise exception 'Invalid checklist action.';
  end if;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.production_checklist(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.production_checklist(uuid,uuid,text,text) to service_role;
