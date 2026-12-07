alter table public.creator_vip_invites
  add column product_collection text not null default 'classics'
    check (product_collection in ('classics', 'plush_charms_v1'));

-- One invitation per creator and programme. Preserve every existing invitation.
alter table public.creator_vip_invites
  drop constraint creator_vip_invites_username_key,
  drop constraint creator_vip_invites_phone_key,
  add constraint creator_vip_invites_username_collection_key unique (username, product_collection),
  add constraint creator_vip_invites_phone_collection_key unique (phone, product_collection);
