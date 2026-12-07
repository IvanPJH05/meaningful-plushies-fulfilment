-- Serialize Shopify entitlement changes while allowing a retry after an interrupted request.
alter table public.creator_vip_invites
  add column claim_lease_token uuid,
  add column claim_lease_until timestamptz;
