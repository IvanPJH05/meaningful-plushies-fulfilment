-- Keep order metadata on the established server service connection.
create function public.vip_shirt_order_details(p_ids uuid[])
returns table(submission_id uuid,username text,creator_name text,order_id text,order_number text,plush_name text,match_count integer)
language plpgsql security invoker set search_path='' as $$
begin
 if coalesce(cardinality(p_ids),0) not between 1 and 101 then
  raise exception 'Select between 1 and 101 shirt designs';
 end if;
 perform public.refresh_vip_shirt_order_links();
 return query
 select s.id,v.username,v.name,o.id,o.order_number,o.data->>'plushName',
 case when s.fulfilment_order_id is null and v.id is not null then
 (select count(*)::int from internal.vip_shirt_order_candidates(s.id)) else 0 end
 from public.shirt_test_submissions s
 left join public.creator_vip_invites v on s.id=v.id and s.invite_hash='creator-vip:'||v.id::text
 left join public.fulfilment_orders o on o.id=s.fulfilment_order_id
 where s.id=any(p_ids);
end;
$$;
revoke all on function public.vip_shirt_order_details(uuid[]) from public,anon,authenticated;
grant execute on function public.vip_shirt_order_details(uuid[]) to service_role;

create or replace function internal.link_vip_shirts_after_sync() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if TG_TABLE_NAME='shirt_test_submissions' then
  if NEW.invite_hash not like 'creator-vip:%' then return NEW;end if;
 end if;
 perform public.refresh_vip_shirt_order_links();
 return NEW;
end;
$$;
