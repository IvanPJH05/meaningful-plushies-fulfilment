-- Wake the private Android counter after a committed change. Neither sales
-- totals nor customer/order identifiers travel through the webhook or FCM.
create table mp_counter_private.android_config (
  singleton boolean primary key default true check (singleton),
  settings jsonb not null
);
-- Load Firebase Android client settings separately for the deployment.
create table mp_counter_private.devices (
  installation uuid primary key,
  session_hash bytea not null,
  registration text unique not null,
  seen timestamptz not null default now()
);
create table mp_counter_private.wakeups (
  ticket uuid primary key default gen_random_uuid(),
  tx bigint unique not null default txid_current(),
  queued timestamptz not null default now()
);
revoke all on mp_counter_private.android_config,mp_counter_private.devices,mp_counter_private.wakeups
  from public,anon,authenticated,service_role,crm_app;

create function mp_counter_private.configure_phone(p_session uuid, p_action text, p_id uuid, p_registration text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  session_hash_value bytea := sha256(uuid_send(p_session));
begin
  if public.dashboard_is_admin(p_session) is not true then return null; end if;
  if p_action='config' then
    return (select settings from mp_counter_private.android_config where singleton);
  end if;
  if p_id is null then return null; end if;
  if p_action='remove' then
    delete from mp_counter_private.devices where installation=p_id and session_hash=session_hash_value;
  elsif p_action='register' and p_registration ~ '^[A-Za-z0-9_:-]{32,1024}$' then
    delete from mp_counter_private.devices where seen < now()-interval '30 days'
        or (registration=p_registration and installation<>p_id);
    if (select count(*) from mp_counter_private.devices where session_hash=session_hash_value
        and installation<>p_id)>=12 then return null; end if;
    insert into mp_counter_private.devices as device (installation,session_hash,registration)
    values (p_id,session_hash_value,p_registration)
    on conflict(installation) do update set session_hash=excluded.session_hash,
      registration=excluded.registration,seen=now();
  else return null;
  end if;
  return '{"ok":true}'::jsonb;
end $$;

create function mp_counter_private.claim_wakeup(p_ticket uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  delete from mp_counter_private.wakeups where ticket=p_ticket and queued>now()-interval '5 minutes';
  if not found then return null; end if;
  delete from mp_counter_private.devices d where d.seen<now()-interval '30 days' or not exists (
    select from public.dashboard_sessions s where s.expires_at>now()
      and sha256(uuid_send(s.token))=d.session_hash and public.dashboard_is_admin(s.token)
  );
  return coalesce((select jsonb_agg(registration) from mp_counter_private.devices),'[]'::jsonb);
end $$;

create function mp_counter_private.wake_android()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  key uuid;
  fields text[] := array['salesChannel','setIndicator','tikTokShopStatus','totalAmount',
    'subtotalAmount','refundedAmount','quantity','productType','product','remark','character',
    'paymentProcessor','creatorFreeOrder','influencerOrder','discountCodeUsed','discountCodes'];
begin
  if not exists (select from mp_counter_private.devices) then return null; end if;
  if tg_op='UPDATE' and old.status is not distinct from new.status
      and old.order_number is not distinct from new.order_number
      and old.order_date is not distinct from new.order_date
      and old.id is not distinct from new.id
      and not exists (select from unnest(fields) f where (old.data->f) is distinct from (new.data->f))
    then return null; end if;
  -- pg_net only dispatches after commit. A batch import needs one wakeup.
  insert into mp_counter_private.wakeups default values on conflict(tx) do nothing returning ticket into key;
  if key is not null then
    delete from mp_counter_private.wakeups where queued<now()-interval '5 minutes';
    perform net.http_post(url:='https://meaningful-plushies-fulfilment.vercel.app/api/counter-push',
        body:=jsonb_build_object('ticket',key),timeout_milliseconds:=20000);
  end if;
  return null;
exception when others then
  -- Never fail a sale because delivery is down.
  raise warning 'Counter refresh deferred (%)',sqlstate;
  return null;
end $$;
revoke all on function mp_counter_private.wake_android(),mp_counter_private.claim_wakeup(uuid),
  mp_counter_private.configure_phone(uuid,text,uuid,text) from public,anon,authenticated,service_role,crm_app;
grant execute on function mp_counter_private.claim_wakeup(uuid),mp_counter_private.configure_phone(uuid,text,uuid,text) to crm_app;
create trigger mp_counter_wake_android after insert or delete or update on public.fulfilment_order_summaries
  for each row execute function mp_counter_private.wake_android();
