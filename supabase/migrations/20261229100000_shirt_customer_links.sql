alter table public.shirt_test_invites
  add column reference text,
  add column character text check (character in ('dinosaur','hunnie','tootsie','dragon-warrior')),
  add column fulfilment_order_id text references public.fulfilment_orders(id) on delete set null;
