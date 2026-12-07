create table public.shirt_test_invites (
  token_hash text primary key,
  expires_at timestamptz not null default (now() + interval '7 days')
);

create table public.shirt_test_submissions (
  id uuid primary key,
  invite_hash text not null references public.shirt_test_invites(token_hash),
  character text not null check (character in ('tootsie', 'dinosaur', 'hunnie', 'dragon-warrior')),
  artwork bytea not null,
  created_at timestamptz not null default now()
);

create index shirt_test_submissions_invite_idx on public.shirt_test_submissions(invite_hash);
create index shirt_test_submissions_created_idx on public.shirt_test_submissions(created_at desc, id desc);

alter table public.shirt_test_invites enable row level security;
alter table public.shirt_test_submissions enable row level security;
revoke all on public.shirt_test_invites, public.shirt_test_submissions from public, anon, authenticated;
