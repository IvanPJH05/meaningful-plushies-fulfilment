import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { provisionVipNativeDiscounts, vipProductHandle, vipShippingCode } from "./creator-vip-native-discounts";
import { createCreatorSampleDiscountCode } from "./manual-orders";
import { mobileServiceClient } from "./mobile-api";
import { syncVipRedemptions } from "./creator-vip-redemption";
import { canSelectVipProduct, vipProductCollection, type VipProductCollection } from "./creator-vip-products";

const inviteFields = "id,code,username,product_collection,discount_code,sample_id,activated_at,registered_at,name,phone,consent_version,created_at,discount_mode,selected_product_handle,shipping_discount_id,redeemed_at";
const usableInvite = "sample_id.not.is.null,and(discount_mode.eq.native,activated_at.not.is.null,shipping_discount_id.is.null)";

export function isVipInviteReady(invite: { sample_id: string | null; activated_at: string | null; discount_mode: string; shipping_discount_id: string | null; redeemed_at: string | null }) {
  return !invite.redeemed_at && (!!invite.sample_id || (invite.discount_mode === "native" && !!invite.activated_at && !invite.shipping_discount_id));
}

function vipClaimToken(code: string) {
  const secret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!secret) throw new Error("Creator claim signing is not configured.");
  return createHmac("sha256", secret).update(`vip-claim:${code}`).digest("hex");
}

function claimResponse(invite: { code: string; discount_code: string; discount_mode: string; selected_product_handle: string | null }) {
  return invite.discount_mode === "native"
    ? { discount: invite.discount_code, claimToken: vipClaimToken(invite.code), selectedProduct: invite.selected_product_handle }
    : { discount: invite.discount_code };
}

export function creatorUsername(value: unknown) {
  if (typeof value !== "string") return "";
  const username = value.trim().replace(/^@/, "").toLowerCase();
  return /^(?=.*[a-z0-9])[a-z0-9._]{1,24}$/.test(username) ? username : "";
}

export function inviteCode(value: unknown) {
  if (typeof value !== "string" || value.length > 48) return "";
  const code = value.trim().toUpperCase().replace(/[\s-]/g, "");
  return /^VIP[0-9A-F]{16}$/.test(code) ? `VIP-${code.slice(3, 11)}-${code.slice(11)}` : "";
}

function creatorPhone(value: unknown) {
  if (typeof value !== "string" || value.length > 24) return "";
  const input = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(input)) return "";
  let digits = input.replace(/\D/g, "");
  if (!input.startsWith("+")) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("0")) digits = `60${digits.slice(1)}`;
  }
  return /^[1-9]\d{6,14}$/.test(digits) ? `+${digits}` : "";
}

export async function listVipInvites() {
  const { data, error } = await mobileServiceClient().from("creator_vip_invites")
    .select(inviteFields).order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  return syncVipRedemptions(data);
}

async function reserveVipInvite(username: string, collection: VipProductCollection) {
  const db = mobileServiceClient();
  const base = `FREE-${collection === "plush_charms_v1" ? "CHARM-" : ""}${username.toUpperCase().replace(/[._]+/g, "-").replace(/^-|-$/g, "")}`;
  for (let suffix = 1; suffix <= 100; suffix++) {
    const { data: existing, error: lookupError } = await db.from("creator_vip_invites")
      .select(inviteFields).eq("username", username).eq("product_collection", collection).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return existing;

    const discount = suffix === 1 ? base : `${base}-${suffix}`;
    const { count, error: sampleError } = await db.from("creator_free_samples")
      .select("id", { count: "exact", head: true }).eq("sample_code", discount);
    if (sampleError) throw sampleError;
    if (count) continue;

    const random = randomBytes(8).toString("hex").toUpperCase();
    const { data, error } = await db.from("creator_vip_invites").insert({
      code: `VIP-${random.slice(0, 8)}-${random.slice(8)}`, username, product_collection: collection, discount_code: discount,
    }).select(inviteFields).single();
    if (!error) return data;
    if (error.code !== "23505") throw error;
  }
  throw new Error("No available discount code for this TikTok username.");
}

export async function issueVipInvite(username: string, collection: VipProductCollection = "classics") {
  if (!vipProductCollection(collection)) throw new Error("Choose a VIP product.");
  const invite = await reserveVipInvite(username, collection);
  if (invite.activated_at) return (await syncVipRedemptions([invite]))[0];

  const db = mobileServiceClient();
  let activation: { sample_id: string | null; discount_mode: "native" | "function"; activated_at: string };
  try {
    // Charms use a single fixed-value discount for the selected charm, never a bundle.
    if (collection === "plush_charms_v1") {
      activation = { sample_id: null, discount_mode: "native", activated_at: new Date().toISOString() };
    } else {
      const discountId = await createCreatorSampleDiscountCode(invite.discount_code, `@${invite.username}`, "classics", { recoverExisting: true });
      await saveVipLedgerSample(invite, discountId);
      activation = { sample_id: invite.id, discount_mode: "function", activated_at: new Date().toISOString() };
    }
  } catch (error) {
    if (!(error instanceof Error) || !/Shop must be on a Shopify Plus plan to activate functions from a custom app/i.test(error.message)) throw error;
    activation = { sample_id: null, discount_mode: "native", activated_at: new Date().toISOString() };
  }

  const { data, error } = await db.from("creator_vip_invites")
    .update(activation).eq("id", invite.id).is("activated_at", null).select(inviteFields).maybeSingle();
  if (error) throw error;
  if (data) return data;
  const { data: activated, error: readError } = await db.from("creator_vip_invites")
    .select(inviteFields).eq("id", invite.id).single();
  if (readError) throw readError;
  return activated;
}

async function saveVipLedgerSample(invite: { id: string; username: string; discount_code: string; created_at: string; product_collection: VipProductCollection }, discountId: string) {
  const db = mobileServiceClient();
  const { error: ledgerError } = await db.from("creator_free_samples").upsert({
    id: invite.id,
    creator_name: `@${invite.username}`,
    creator_url: `https://www.tiktok.com/@${invite.username}`,
    sample_code: invite.discount_code,
    product_collection: invite.product_collection,
    shopify_discount_id: discountId,
    given_at: invite.created_at,
    notes: invite.product_collection === "plush_charms_v1" ? "VIP Plush Charm Creator Program - one charm" : "VIP Creator Program",
  }, { onConflict: "id", ignoreDuplicates: true });
  if (ledgerError) throw ledgerError;
}

export async function checkVipInvite(value: unknown, collection: VipProductCollection = "classics") {
  const code = inviteCode(value);
  if (!code) return { error: "invalid_invite" };
  const { data, error } = await mobileServiceClient().from("creator_vip_invites")
    .select(inviteFields).eq("code", code).maybeSingle();
  if (error) throw error;
  if (!data || data.product_collection !== collection) return { error: "invalid_invite" };
  const [invite] = await syncVipRedemptions([data]);
  if (invite.redeemed_at) return { error: "used_invite" };
  if (!isVipInviteReady(invite)) return { error: "invalid_invite" };
  return {
    username: `@${invite.username}`,
    name: invite.name ?? "",
    phone: invite.phone ?? "",
    consent: !!invite.consent_version,
    ...(invite.registered_at ? claimResponse(invite) : {}),
  };
}

export async function registerVipCreator(input: { invite?: unknown; name?: unknown; phone?: unknown; consent?: unknown; productCollection?: VipProductCollection }) {
  const code = inviteCode(input.invite);
  if (!code) return { error: "invalid_invite" };
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const phone = creatorPhone(input.phone);
  if (!name || name.length > 100 || !phone || input.consent !== true) return { error: "invalid_details" };

  const db = mobileServiceClient();
  const { data: previous, error: readError } = await db.from("creator_vip_invites")
    .select(inviteFields).eq("code", code).maybeSingle();
  if (readError) throw readError;
  if (!previous || previous.product_collection !== (input.productCollection ?? "classics")) return { error: "invalid_invite" };
  const [invite] = await syncVipRedemptions([previous]);
  if (invite.redeemed_at) return { error: "used_invite" };
  if (!isVipInviteReady(invite)) return { error: "invalid_invite" };

  const { data, error } = await db.from("creator_vip_invites")
    .update({ name, phone, registered_at: invite.registered_at ?? new Date().toISOString(), consent_version: "creator-marketing-v1" })
    .eq("id", invite.id).is("redeemed_at", null).or(usableInvite)
    .select("code,discount_code,discount_mode,selected_product_handle").maybeSingle();
  if (error?.code === "23505") return { error: "duplicate_creator" };
  if (error) throw error;
  if (data) return claimResponse(data);

  return { error: "used_invite" };
}

export async function claimVipProduct(input: { invite?: unknown; claimToken?: unknown; product?: unknown; productCollection?: VipProductCollection }) {
  const code = inviteCode(input.invite);
  const token = input.claimToken;
  const collection = input.productCollection ?? "classics";
  const product = vipProductHandle(input.product, collection);
  if (!code || !product || typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token) ||
      !timingSafeEqual(Buffer.from(token, "hex"), Buffer.from(vipClaimToken(code), "hex"))) return { error: "invalid_invite" };

  const db = mobileServiceClient();
  const { data: previous, error: readError } = await db.from("creator_vip_invites")
    .select(inviteFields).eq("code", code).eq("discount_mode", "native").not("registered_at", "is", null).maybeSingle();
  if (readError) throw readError;
  if (!previous || previous.product_collection !== collection) return { error: "invalid_invite" };
  const [current] = await syncVipRedemptions([previous]);
  if (current.redeemed_at) return { error: "used_invite" };
  const lease = randomUUID();
  const { data: invite, error: reserveError } = await db.from("creator_vip_invites")
    .update({ claim_lease_token: lease, claim_lease_until: new Date(Date.now() + 180_000).toISOString() })
    .eq("id", current.id).eq("discount_mode", "native").is("redeemed_at", null)
    .or(`claim_lease_until.is.null,claim_lease_until.lt.${new Date().toISOString()}`)
    .select(inviteFields).maybeSingle();
  if (reserveError) throw reserveError;
  if (!invite) return { error: "claim_in_progress" };
  try {
    if (!isVipInviteReady(invite)) return { error: "invalid_invite" };
    const [checked] = await syncVipRedemptions([invite]);
    if (checked.redeemed_at) return { error: "used_invite" };
    if (!canSelectVipProduct(invite.selected_product_handle, product, collection)) return { error: "product_already_selected" };
    // Reconcile Billy on every claim, including a retry after a partial Shopify/database failure.
    const billy = collection === "classics" && /^build-your-meaningful-plushie-wa-b-(5|10|20)s$/.test(product);
    if (billy || invite.selected_product_handle !== product || !invite.shipping_discount_id || !invite.sample_id) {
      const discounts = await provisionVipNativeDiscounts(invite, product);
      await saveVipLedgerSample(invite, discounts.productId);
      const { data: saved, error } = await db.from("creator_vip_invites")
        .update({ sample_id: invite.id, shipping_discount_id: discounts.shippingId, selected_product_handle: product })
        .eq("id", invite.id).eq("claim_lease_token", lease).is("redeemed_at", null).select("id").maybeSingle();
      if (error) throw error;
      if (!saved) return { error: "used_invite" };
    }
    return { discount: invite.discount_code, shippingDiscount: vipShippingCode(invite.id) };
  } finally {
    const { error } = await db.from("creator_vip_invites")
      .update({ claim_lease_token: null, claim_lease_until: null }).eq("id", invite.id).eq("claim_lease_token", lease);
    if (error) console.error("VIP claim reservation could not be released", error);
  }
}
