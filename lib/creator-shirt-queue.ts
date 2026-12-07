import { inviteCode, isVipInviteReady } from "./creator-vip";
import { provisionVipShirtDiscount } from "./creator-vip-native-discounts";
import { syncVipRedemptions } from "./creator-vip-redemption";
import { mobileServiceClient } from "./mobile-api";
import { shirtTestReference } from "./shirt-print-batch";
import { prepareQueuedShirtArtwork } from "./shirt-queue-artwork";

async function getBillyShirtInvitation(code: string) {
  if (!code) return { error: "Complete VIP signup before submitting a shirt.", status: 403 };
  const db = mobileServiceClient();
  const { data: invitation, error: vipError } = await db.from("creator_vip_invites")
    .select("id,username,discount_code,sample_id,activated_at,discount_mode,shipping_discount_id,redeemed_at,selected_product_handle")
    .eq("code", code).eq("product_collection", "classics").not("registered_at", "is", null)
    .is("redeemed_at", null).maybeSingle();
  if (vipError) throw vipError;
  if (!invitation) return { error: "Complete VIP signup before submitting a shirt.", status: 403 };
  const [vip] = await syncVipRedemptions([invitation]);
  if (!isVipInviteReady(vip) || (vip.selected_product_handle && !/^build-your-meaningful-plushie-wa-b-(5|10|20)s$/.test(vip.selected_product_handle))) {
    return { error: "This invitation can no longer submit a Billy shirt.", status: 403 };
  }
  return { vip, db };
}

export async function claimQueuedCreatorShirt(invite: unknown, discount: string, product: unknown) {
  const found = await getBillyShirtInvitation(inviteCode(invite));
  if (!found.vip || found.vip.discount_code !== discount || found.vip.selected_product_handle !== product) {
    throw new Error("The Billy shirt invitation could not be verified.");
  }
  const { vip, db } = found;
  const { data: shirt, error } = await db.from("shirt_test_submissions").select("id")
    .eq("id", vip.id).eq("invite_hash", `creator-vip:${vip.id}`).maybeSingle();
  if (error) throw error;
  if (!shirt) throw new Error("Save the custom shirt to the print queue before claiming your discount.");
  return provisionVipShirtDiscount(vip);
}

export async function saveCreatorShirtToPrintQueue(request: Request) {
  const found = await getBillyShirtInvitation(inviteCode(request.headers.get("x-shirt-creator-invite")));
  if (!found.vip) return { error: found.error, status: found.status };
  const { vip, db } = found;

  const prepared = await prepareQueuedShirtArtwork(request, "png");
  if ("error" in prepared) return prepared;
  const { artwork } = prepared;

  // This namespace is internal. The test upload route accepts only hashed test tokens.
  const inviteHash = `creator-vip:${vip.id}`;
  const { error: inviteError } = await db.from("shirt_test_invites")
    .upsert({ token_hash: inviteHash }, { onConflict: "token_hash", ignoreDuplicates: true });
  if (inviteError) throw inviteError;

  const encodedArtwork = `\\x${artwork.toString("hex")}`;
  const { data: inserted, error: insertError } = await db.from("shirt_test_submissions").upsert({
    id: vip.id, invite_hash: inviteHash, character: "dinosaur", artwork: encodedArtwork,
  }, { onConflict: "id", ignoreDuplicates: true }).select("id").maybeSingle();
  if (insertError) throw insertError;
  if (!inserted) {
    const { data: updated, error: updateError } = await db.from("shirt_test_submissions")
      .update({ artwork: encodedArtwork }).eq("id", vip.id).eq("invite_hash", inviteHash).select("id").maybeSingle();
    if (updateError) throw updateError;
    if (!updated) return { error: "The print reference is already in use.", status: 409 };
  }
  return { reference: shirtTestReference(vip.id, true), status: inserted ? 201 : 200 };
}
