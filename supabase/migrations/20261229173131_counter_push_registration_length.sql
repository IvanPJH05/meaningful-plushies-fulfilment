-- Check length separately because PostgreSQL bounds repetition counts at 255.
create or replace function mp_counter_private.configure_phone(p_session uuid, p_action text, p_id uuid, p_registration text)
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
  elsif p_action='register' and length(p_registration) between 32 and 1024 and p_registration ~ '^[A-Za-z0-9_:-]+$' then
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

