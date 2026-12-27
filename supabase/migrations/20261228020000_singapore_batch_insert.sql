-- An unlabelled Singapore order uses a printed marker for production only.
-- Do not create tracking numbers or change packing/dispatch verification.
create or replace function public.production_singapore_insert(order_data jsonb)
returns boolean language sql immutable set search_path = pg_catalog as $$
  select coalesce(order_data->>'shippingLabelUrl','') ~ '^[[:space:]]*$'
     and coalesce(order_data->>'address','') ~* '(^|[,\n])[[:space:]]*(singapore|sg)([[:space:],]+[0-9]{6})?[[:space:].]*$';
$$;
revoke all on function public.production_singapore_insert(jsonb) from public, anon, authenticated;
grant execute on function public.production_singapore_insert(jsonb) to service_role;

-- Both the checklist and the final handoff independently check for labels.
do $migration$
declare
  checklist text := pg_get_functiondef('public.production_checklist(uuid,uuid,text,text)'::regprocedure);
  preparation text := pg_get_functiondef('public.production_prepare_labels(uuid,uuid,text,jsonb)'::regprocedure);
  ready text := $gate$bool_and(nullif(btrim(o.data->>'shippingLabelUrl'),'') is not null and
    regexp_replace(upper(coalesce(o.data->>'trackingNumber','')),'[[:space:]-]','','g') ~ '^[A-Z0-9]{6,40}$')$gate$;
  missing text := $gate$and coalesce(o.data->>'shippingLabelUrl','')='' then raise exception 'Pair every required shipping label, or record an issue decision'$gate$;
begin
  if strpos(checklist,ready)=0 or strpos(preparation,missing)=0 then
    raise exception 'Review the production label checks before upgrading';
  end if;
  execute replace(checklist,ready,replace(ready,'bool_and(','bool_and(public.production_singapore_insert(o.data) or '));
  execute replace(preparation,missing,'and not public.production_singapore_insert(o.data) ' || missing);
end;
$migration$;
