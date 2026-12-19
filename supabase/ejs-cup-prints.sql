-- Only the server-side print API can access customer records.
create table public.ejs_cup_prints (
  id text primary key check (id ~ '^[0-9a-f]{40}$'),
  name text not null check (length(trim(name)) between 1 and 90),
  thumbnail text not null check (length(thumbnail) between 10 and 250000),
  lettering_override text check (length(lettering_override) between 10 and 250000),
  created_at timestamptz not null default now(),
  printed_at timestamptz
);
alter table public.ejs_cup_prints enable row level security;
revoke all on public.ejs_cup_prints from public, anon, authenticated;
grant select, insert, update, delete on public.ejs_cup_prints to service_role;
create index ejs_cup_prints_newest on public.ejs_cup_prints (created_at desc, id);
