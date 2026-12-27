-- Keep existing print confirmations, staff permissions and tracking checks.
-- Older clients can still record a ZIP download, but it is never a prerequisite.
do $migration$
declare
  definition text := pg_get_functiondef('public.production_checklist(uuid,uuid,text,text)'::regprocedure);
  required_tasks text := $old$foreach job in array array['voice','tags','packing'] loop$old$;
  blocked_items text := $old$bool_or(i.issue<>'' or i.stage not in ('received','labels_printed'))$old$;
  handoff text := $old$for v in select id,version from public.production_items where batch_id=p_batch and disposition='active' order by order_id loop$old$;
begin
  if strpos(definition,required_tasks)=0 or strpos(definition,blocked_items)=0
     or strpos(definition,handoff)=0 or strpos(definition,'verify tracking')=0 then
    raise exception 'Check production_checklist definition before upgrading';
  end if;
  definition := replace(definition,required_tasks,$new$foreach job in array array['tags','packing'] loop$new$);
  -- A parcel packed before manual closure must never be sent back to sewing.
  -- Require at least one pending item and retain both kinds of issue hold.
  definition := replace(definition,blocked_items,
    $new$bool_or(i.issue<>'' or coalesce(o.data->>'status','')='issue'
      or i.stage not in ('received','labels_printed','packed','collected','delivered'))
      or not bool_or(i.stage in ('received','labels_printed'))$new$);
  definition := replace(definition,handoff,
    $new$for v in select id,version from public.production_items where batch_id=p_batch and disposition='active'
      and stage='labels_printed' order by order_id loop$new$);
  execute definition;
end;
$migration$;
