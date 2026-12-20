alter table public.shirt_test_submissions
 add column fulfilment_order_id text references public.fulfilment_orders(id) on delete set null,
 add column order_linked_at timestamptz;
create unique index shirt_one_design_per_order_item on public.shirt_test_submissions(fulfilment_order_id) where fulfilment_order_id is not null;

create function internal.vip_shirt_order_candidates(p_shirt uuid default null)
returns table(submission_id uuid,order_id text)
language sql stable security invoker set search_path='' as $$
 select s.id,o.id
 from public.shirt_test_submissions s
 join public.creator_vip_invites v on s.id=v.id and s.invite_hash='creator-vip:'||v.id::text
 join public.fulfilment_orders o on
   (upper(trim(o.data->>'discountCodeUsed'))=upper(trim(v.discount_code))
    or exists(select 1 from jsonb_array_elements_text(case when jsonb_typeof(o.data->'discountCodes')='array' then o.data->'discountCodes' else '[]'::jsonb end) d(code) where upper(trim(d.code))=upper(trim(v.discount_code))))
 where (p_shirt is null or s.id=p_shirt)
 and nullif(trim(v.discount_code),'') is not null and v.product_collection='classics'
 and coalesce(o.data->>'productType','')<>'plush_charm'
 and lower(replace(o.data->>'character','-',' ')) in
   (case when s.character='dinosaur' then 'billy' else replace(s.character,'-',' ') end,s.character);
$$;
revoke all on function internal.vip_shirt_order_candidates(uuid) from public,anon,authenticated;
grant execute on function internal.vip_shirt_order_candidates(uuid) to service_role;

create function public.refresh_vip_shirt_order_links() returns integer
language plpgsql security invoker set search_path='' as $$
declare linked integer;
begin
 perform pg_advisory_xact_lock(272420,1);
 with candidates as (select * from internal.vip_shirt_order_candidates()),
 unique_matches as (select submission_id,min(order_id) as order_id from candidates group by submission_id having count(*)=1)
 update public.shirt_test_submissions s
 set fulfilment_order_id=u.order_id,order_linked_at=now()
 from unique_matches u where s.id=u.submission_id and s.fulfilment_order_id is null
 and not exists(select 1 from candidates other where other.order_id=u.order_id and other.submission_id<>u.submission_id)
 and not exists(select 1 from public.shirt_test_submissions occupied where occupied.fulfilment_order_id=u.order_id);
 get diagnostics linked=row_count;
 return linked;
end;
$$;
revoke all on function public.refresh_vip_shirt_order_links() from public,anon,authenticated;
grant execute on function public.refresh_vip_shirt_order_links() to service_role;

create function internal.link_vip_shirts_after_sync() returns trigger
language plpgsql security invoker set search_path='' as $$
begin perform public.refresh_vip_shirt_order_links();return new;end;
$$;
revoke all on function internal.link_vip_shirts_after_sync() from public,anon,authenticated;
grant execute on function internal.link_vip_shirts_after_sync() to service_role;
create trigger vip_shirt_order_insert after insert on public.fulfilment_orders
 for each row execute function internal.link_vip_shirts_after_sync();
create trigger vip_shirt_order_update after update of data on public.fulfilment_orders
 for each row when (old.data->'discountCodes' is distinct from new.data->'discountCodes'
 or old.data->>'discountCodeUsed' is distinct from new.data->>'discountCodeUsed'
 or old.data->>'character' is distinct from new.data->>'character')
 execute function internal.link_vip_shirts_after_sync();
create trigger vip_shirt_design_insert after insert on public.shirt_test_submissions
 for each row execute function internal.link_vip_shirts_after_sync();
create trigger vip_shirt_design_update after update of invite_hash,character on public.shirt_test_submissions
 for each row execute function internal.link_vip_shirts_after_sync();

select public.refresh_vip_shirt_order_links();
