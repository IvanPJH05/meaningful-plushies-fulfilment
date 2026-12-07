import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import { certificateMediaForLineItem, certificateMetaobjectForOrder, createCertificateMetaobject, plushBackgroundForMeaningfulNote, setShopifyOrderMetafield, shopDomain, shopifyGraphql, shopifyOrderMetafieldSnapshot, updateCertificateMetaobject } from "./shopify-orders";
import { isPlushCharmOrder } from "./plush-charm";
import type { Order } from "./types";
import { sessionIdForOrder } from "./customisation-links";
import { voiceBackupFileName } from "./voice-file-name";
import { linkedCertificate } from "./linked-certificate";

const SESSION_TABLE = "customisation_sessions";
const AUDIO_BUCKET = "customisation-audio";
const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://meaningful-plushies-fulfilment.vercel.app").replace(/\/$/, "");
const storefrontCustomisationUrl = process.env.CUSTOMISATION_STOREFRONT_URL || "https://meaningfulplushies.com/pages/birth-certificate-customization?view=customise-your-plushie";

/** The secure customisation page for each plushie and recorder option. */
const CUSTOMISATION_PAGE_PATHS: Record<string, Record<number, string>> = {
  billy: { 5: "billy-5s", 10: "billy-10s", 20: "billy-20s" },
  hunnie: { 5: "hunnie-5s", 10: "hunnie-10s", 20: "hunnie-20s" },
  tootsie: { 5: "tootsie-5s", 10: "tootsie-10s", 20: "tootsie-20s" },
  "dragon warrior": { 5: "dw-5s", 10: "dw-10s", 20: "dw-20s" },
};

export type CustomisationMode = "complete_now" | "fill_later";
export type DeliveryMethod = "email" | "whatsapp";

export type PendingCustomisation = {
  fulfilmentOrderId: string;
  deliveryMethod: DeliveryMethod;
  contact: string;
  linkSentAt: string | null;
  expiresAt: string | null;
};

export type CustomisationForm = {
  plushName: string;
  gender: string;
  birthDate: string;
  birthPlace: string;
  favouritePerson: string;
  belongsTo: string;
  meaningfulNote: string;
};

export const emptyCustomisationForm = (): CustomisationForm => ({
  plushName: "",
  gender: "",
  birthDate: "",
  birthPlace: "",
  favouritePerson: "",
  belongsTo: "",
  meaningfulNote: "",
});

type BillyVipContact = { name: string; email: string; phone: string; address: string };

type SessionRow = {
  id: string;
  token_hash: string;
  token_cipher?: string | null;
  order_id: string | null;
  order_number: string | null;
  line_item_id: string | null;
  fulfilment_order_id?: string | null;
  certificate_code?: string | null;
  certificate_metaobject_id?: string | null;
  mode: CustomisationMode;
  delivery_method: DeliveryMethod | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: "draft" | "pending_payment" | "awaiting_customisation" | "submitted" | "expired" | "cancelled";
  form_data: Partial<CustomisationForm> & { customisationPageUrl?: string; productType?: "plush_charm" | "snowy_charm" | string; billyVipContact?: string };
  voice_storage_path: string | null;
  google_drive_file_id?: string | null;
  google_drive_file_name?: string | null;
  google_drive_backed_up_at?: string | null;
  link_sent_at: string | null;
  link_opened_at: string | null;
  completed_at: string | null;
  expires_at: string | null;
};

const ORDER_SUMMARY_VIDEO_METAOBJECT_TYPE = process.env.SHOPIFY_ORDER_SUMMARY_VIDEO_METAOBJECT_TYPE || "order_summary";

function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://joaoirpegnkexmktylop.supabase.co";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for customisation sessions.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function encryptionKey() {
  const raw = process.env.CUSTOMISATION_TOKEN_ENCRYPTION_KEY || process.env.CRM_CREDENTIAL_ENCRYPTION_KEY || "";
  if (!raw) throw new Error("A protected encryption key is required for customisation sessions.");

  // The dedicated key is preferred. The existing fulfilment credential key is
  // a safe production fallback, with a context-specific derivation so the two
  // features never use the same AES key directly.
  if (process.env.CUSTOMISATION_TOKEN_ENCRYPTION_KEY) {
    const key = /^[a-f0-9]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
    if (key.length !== 32) throw new Error("CUSTOMISATION_TOKEN_ENCRYPTION_KEY must be a 32-byte base64 or 64-character hex value.");
    return key;
  }

  return createHash("sha256").update(`meaningful-plushies-customisation-token:${raw}`).digest();
}

function encryptToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${encrypted.toString("base64url")}`;
}

function decryptToken(ciphertext: string) {
  const [ivText, tagText, dataText] = ciphertext.split(".");
  if (!ivText || !tagText || !dataText) return "";
  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivText, "base64url"));
    decipher.setAuthTag(Buffer.from(tagText, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

function requiredText(value: unknown, max?: number) {
  const text = typeof value === "string" ? value.trim() : "";
  return max ? text.slice(0, max) : text;
}

function customerCustomisationLink(token: string, pageUrl?: string) {
  const url = new URL(pageUrl || storefrontCustomisationUrl);
  url.searchParams.set("token", token);
  return url.toString();
}

function customisationPageForOrder(order: Pick<Order, "character" | "voiceLength">) {
  const character = order.character.trim().toLowerCase();
  const pageHandle = CUSTOMISATION_PAGE_PATHS[character]?.[Number(order.voiceLength)];
  return pageHandle
    ? `https://meaningfulplushies.com/pages/${pageHandle}?view=customise-your-plushie`
    : storefrontCustomisationUrl;
}

export function normaliseCustomisationForm(value: unknown): CustomisationForm | null {
  const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const form = {
    plushName: requiredText(source.plushName, 20),
    gender: requiredText(source.gender, 20),
    birthDate: requiredText(source.birthDate, 20),
    birthPlace: requiredText(source.birthPlace, 20),
    favouritePerson: requiredText(source.favouritePerson, 20),
    belongsTo: requiredText(source.belongsTo, 20),
    meaningfulNote: requiredText(source.meaningfulNote),
  };
  return Object.values(form).every(Boolean) ? form : null;
}

/** Server-only reconciliation data for orders completed before the current fulfilment sync was released. */
export async function submittedCustomisationForOrder(orderNumber: string) {
  const { data, error } = await serviceClient().from(SESSION_TABLE)
    .select("form_data,voice_storage_path,certificate_code,certificate_metaobject_id,completed_at")
    .eq("order_number", orderNumber)
    .eq("status", "submitted")
    .order("completed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  const formData = data.form_data && typeof data.form_data === "object" ? data.form_data as Record<string, unknown> : {};
  const form = normaliseCustomisationForm(formData) || (formData.productType === "plush_charm" ? emptyCustomisationForm() : null);
  if (!form || !data.voice_storage_path) return null;
  return {
    form,
    voiceStoragePath: String(data.voice_storage_path),
    certificateCode: String(data.certificate_code || ""),
    certificateMetaobjectId: String(data.certificate_metaobject_id || ""),
    completedAt: String(data.completed_at || ""),
  };
}

export async function createDeferredSession(input: {
  deliveryMethod: DeliveryMethod;
  contactEmail?: string;
  contactPhone?: string;
}) {
  const deliveryMethod = input.deliveryMethod;
  const contactEmail = requiredText(input.contactEmail, 254).toLowerCase();
  const contactPhone = requiredText(input.contactPhone, 40);
  if (deliveryMethod !== "email" && deliveryMethod !== "whatsapp") throw new Error("Choose email or WhatsApp.");
  if (deliveryMethod === "email" && !/^\S+@\S+\.\S+$/.test(contactEmail)) throw new Error("Enter a valid email address.");
  if (deliveryMethod === "whatsapp" && contactPhone.replace(/\D/g, "").length < 8) throw new Error("Enter a valid WhatsApp number.");

  const token = randomBytes(32).toString("base64url");
  const { data, error } = await serviceClient().from(SESSION_TABLE).insert({
    token_hash: hashToken(token),
    token_cipher: encryptToken(token),
    mode: "fill_later",
    delivery_method: deliveryMethod,
    contact_email: contactEmail || null,
    contact_phone: contactPhone || null,
    status: "pending_payment",
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  }).select("id").single();
  if (error) throw new Error(error.message);
  return { id: String(data.id), token, url: customerCustomisationLink(token) };
}

/** Creates an already-completed customisation that will be attached when its cart item becomes an order. */
export async function createCompleteNowSession(vipContact?: BillyVipContact) {
  const token = randomBytes(32).toString("base64url");
  const { data, error } = await serviceClient().from(SESSION_TABLE).insert({
    token_hash: hashToken(token),
    token_cipher: encryptToken(token),
    mode: "complete_now",
    status: "pending_payment",
    ...(vipContact ? { form_data: { billyVipContact: encryptToken(JSON.stringify(vipContact)) } } : {}),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  }).select("id").single();
  if (error) throw new Error(error.message);
  return { id: String(data.id), token };
}

/** Saves an audio-only Snowy Charm message without creating certificate details. */
export async function saveSnowyCharmVoice(token: string, voiceStoragePath: string) {
  const session = await sessionByToken(token);
  if (!session || !["pending_payment", "submitted"].includes(session.status) || (session.status === "submitted" && session.order_number)) throw new Error("This Snowy Charm audio session is no longer available.");
  if (!voiceStoragePath.startsWith(`${session.id}/`)) throw new Error("Please upload your voice recording first.");

  const completedAt = new Date().toISOString();
  const { error } = await serviceClient().from(SESSION_TABLE).update({
    form_data: { ...session.form_data, productType: "plush_charm" },
    voice_storage_path: voiceStoragePath,
    status: "submitted",
    completed_at: completedAt,
    updated_at: completedAt,
  }).eq("id", session.id);
  if (error) throw new Error(error.message);
  return { sessionId: session.id };
}

async function sessionByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{40,100}$/.test(token)) return null;
  const { data, error } = await serviceClient().from(SESSION_TABLE).select("*").eq("token_hash", hashToken(token)).maybeSingle();
  if (error) throw new Error(error.message);
  return data as SessionRow | null;
}

export async function getPublicSession(token: string) {
  const session = await sessionByToken(token);
  if (!session || session.status === "cancelled" || session.status === "expired") return null;
  if (session.expires_at && new Date(session.expires_at).getTime() < Date.now()) {
    await serviceClient().from(SESSION_TABLE).update({ status: "expired" }).eq("id", session.id);
    return null;
  }
  if (!session.link_opened_at) await serviceClient().from(SESSION_TABLE).update({ link_opened_at: new Date().toISOString() }).eq("id", session.id);
  const publicForm = { ...session.form_data };
  delete publicForm.billyVipContact;
  return {
    status: session.status,
    submitted: session.status === "submitted",
    form: publicForm,
    hasVoice: Boolean(session.voice_storage_path),
  };
}

type VideoReference = {
  url?: string;
  sources?: Array<{ url?: string; mimeType?: string }>;
};

function normaliseVideoName(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function orderSummaryVideoName(lineItems: Array<{ name?: string; title?: string; variant?: { title?: string } | null }>) {
  const description = lineItems.map((line) => `${line.name || ""} ${line.title || ""} ${line.variant?.title || ""}`).join(" ").toUpperCase();
  const characters: Array<[string, string[]]> = [
    ["BILLY", ["BILLY"]],
    ["HUN", ["HUNNIE", "HUN"]],
    ["TOOT", ["TOOT"]],
    ["DW", ["DRAGON WARRIOR", "DW"]],
  ];
  const character = characters.find(([, aliases]) => aliases.some((alias) => description.includes(alias)))?.[0] || "";
  const seconds = ["20", "10", "5"].find((length) => new RegExp(`\\b${length}\\s*(?:S|SEC|SECOND)`, "i").test(description)) || "";
  return character && seconds ? `${character} ${seconds}s` : "";
}

/**
 * Finds the Order Summary entry for this session's purchased plushie and
 * speaker length. The token is still required, so an order number alone
 * cannot be used to reveal a customer's video.
 */
export async function orderVideoForCustomisationToken(token: string) {
  const session = await sessionByToken(token);
  if (!session || !session.order_id || session.status === "cancelled" || session.status === "expired") return null;
  const domain = shopDomain();
  if (!domain) return null;

  const result = await shopifyGraphql<{
    data?: {
      order?: { lineItems?: { nodes?: Array<{ name?: string; title?: string; variant?: { title?: string } | null }> } | null } | null;
      metaobjects?: { nodes?: Array<{ fields?: Array<{ key?: string; value?: string; reference?: VideoReference | null }> }> } | null;
    };
  }>(domain, `
    query CustomisationOrderVideo($orderId: ID!, $type: String!) {
      order(id: $orderId) {
        lineItems(first: 50) { nodes { name title variant { title } } }
      }
      metaobjects(type: $type, first: 250) {
        nodes {
          fields {
            key
            value
            reference {
              ... on GenericFile { url }
              ... on Video { sources { url mimeType } }
            }
          }
        }
      }
    }
  `, { orderId: session.order_id, type: ORDER_SUMMARY_VIDEO_METAOBJECT_TYPE });

  const videoName = orderSummaryVideoName(result?.data?.order?.lineItems?.nodes ?? []);
  if (!videoName) return null;
  const expectedName = normaliseVideoName(videoName);

  for (const entry of result?.data?.metaobjects?.nodes ?? []) {
    const fields = new Map((entry.fields ?? []).map((field) => [field.key || "", field]));
    const title = fields.get("name")?.value || "";
    const video = fields.get("video")?.reference;
    if (normaliseVideoName(title) === expectedName && video) {
      const source = video.url || video.sources?.find((item) => item.url)?.url || "";
      if (source) return { url: source, title: title || "Your Meaningful Plushie" };
    }
  }
  return null;
}

export async function createVoiceUpload(token: string, fileName: string, contentType: string) {
  const session = await sessionByToken(token);
  if (!session || !["awaiting_customisation", "pending_payment", "submitted"].includes(session.status) || (session.status === "submitted" && session.order_number)) throw new Error("This customisation link is no longer available.");
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "voice-audio";
  const path = `${session.id}/${randomBytes(12).toString("hex")}-${safeName}`;
  const { data, error } = await serviceClient().storage.from(AUDIO_BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw new Error(error?.message || "Could not prepare the voice upload.");
  return { path, token: data.token, signedUrl: data.signedUrl };
}

export async function uploadVoiceFile(token: string, file: File) {
  const session = await sessionByToken(token);
  if (!session || !["awaiting_customisation", "pending_payment"].includes(session.status)) throw new Error("This customisation link is no longer available.");
  if (file.size > 200 * 1024 * 1024) throw new Error("Your file must be 200 MB or smaller.");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "voice-audio";
  const path = `${session.id}/${randomBytes(12).toString("hex")}-${safeName}`;
  const { error } = await serviceClient().storage.from(AUDIO_BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

export async function saveSubmittedSession(token: string, formValue: unknown, voiceStoragePath: string) {
  const form = normaliseCustomisationForm(formValue);
  if (!form) throw new Error("Please complete every birth certificate field.");
  const session = await sessionByToken(token);
  if (!session || !["awaiting_customisation", "pending_payment", "submitted"].includes(session.status) || (session.status === "submitted" && session.order_number)) throw new Error("This customisation link is no longer available.");
  if (!voiceStoragePath.startsWith(`${session.id}/`)) throw new Error("Please upload your voice recording first.");

  const completedAt = new Date().toISOString();
  const { error } = await serviceClient().from(SESSION_TABLE).update({
    form_data: { ...session.form_data, ...form },
    voice_storage_path: voiceStoragePath,
    updated_at: completedAt,
  }).eq("id", session.id);
  if (error) throw new Error(error.message);
  // "Complete it now" happens before Shopify has an order number. Store the
  // completed form and file on its session first; the order webhook will use
  // the line-item session ID to attach and copy it immediately after checkout.
  if (!session.order_number) {
    const { error: pendingCompletionError } = await serviceClient().from(SESSION_TABLE).update({
      status: "submitted",
      completed_at: completedAt,
      updated_at: completedAt,
    }).eq("id", session.id);
    if (pendingCompletionError) throw new Error(pendingCompletionError.message);
    return { sessionId: session.id, fulfilmentOrderId: "" };
  }
  const linkedOrder = await fulfilmentOrderForSession(session);
  let certificateCode = session.certificate_code || "";
  if (!certificateCode && session.order_number) {
    const certificate = await certificateMetaobjectForOrder(session.order_number).catch(() => null);
    if (certificate) {
      certificateCode = certificate.code;
      await serviceClient().from(SESSION_TABLE).update({
        certificate_code: certificate.code,
        certificate_metaobject_id: certificate.id,
        updated_at: completedAt,
      }).eq("id", session.id);
    }
  }
  if (!certificateCode && session.order_number && linkedOrder) {
    const certificate = await createCertificateMetaobject({
      orderNumber: session.order_number,
      createdAt: linkedOrder.orderDate || completedAt,
      plushDetails: linkedOrder.product || linkedOrder.character,
      certificate: certificateMediaForLineItem(linkedOrder.product, linkedOrder.character),
      plushBackgroundBottom: plushBackgroundForMeaningfulNote(form.meaningfulNote),
      idName: form.plushName,
      gender: form.gender,
      bornOn: form.birthDate,
      birthplace: form.birthPlace,
      favouritePerson: form.favouritePerson,
      belongsTo: form.belongsTo,
      meaningfulNote: form.meaningfulNote,
      meaningfulMessage: `supabase-storage:${voiceStoragePath}`,
    });
    if (certificate) {
      certificateCode = certificate.code;
      await serviceClient().from(SESSION_TABLE).update({ certificate_code: certificate.code, certificate_metaobject_id: certificate.id, updated_at: completedAt }).eq("id", session.id);
    }
  }
  if (!certificateCode) throw new Error("Your certificate could not be linked to this order. Please try again shortly.");
  const certificateUpdated = await updateCertificateMetaobject({
    code: certificateCode,
    orderNumber: session.order_number || "",
    createdAt: linkedOrder?.orderDate || completedAt,
    plushDetails: linkedOrder?.product || linkedOrder?.character,
    certificate: linkedOrder ? certificateMediaForLineItem(linkedOrder.product, linkedOrder.character) : undefined,
    idName: form.plushName,
    gender: form.gender,
    bornOn: form.birthDate,
    birthplace: form.birthPlace,
    favouritePerson: form.favouritePerson,
    belongsTo: form.belongsTo,
    meaningfulNote: form.meaningfulNote,
    plushBackgroundBottom: plushBackgroundForMeaningfulNote(form.meaningfulNote),
    meaningfulMessage: `supabase-storage:${voiceStoragePath}`,
  });
  if (!certificateUpdated) throw new Error("Your certificate could not be updated. Please try again.");
  if (session.fulfilment_order_id) await applySubmittedSessionToFulfilmentOrder(session.fulfilment_order_id, form, voiceStoragePath, certificateCode);
  if (session.order_id && !await setShopifyOrderMetafield(session.order_id, uploadLiftCompatibleText(form, voiceStoragePath, {
    orderNumber: session.order_number || "",
    product: linkedOrder?.product || "Meaningful Plushie",
    character: linkedOrder?.character || "",
    salesChannel: linkedOrder?.salesChannel,
    certificateCode,
  }))) throw new Error("Your order customisation could not be saved. Please try again.");
  const { error: completionError } = await serviceClient().from(SESSION_TABLE).update({ status: "submitted", completed_at: completedAt, updated_at: completedAt }).eq("id", session.id);
  if (completionError) throw new Error(completionError.message);
  await backupVoiceToGoogleDrive({ ...session, voice_storage_path: voiceStoragePath }, form.plushName).catch(() => false);
  return { sessionId: session.id, fulfilmentOrderId: session.fulfilment_order_id || "" };
}

export async function attachCertificateToSessions(orderId: string, orderNumber: string, certificate: { code: string; id: string }) {
  const { error } = await serviceClient().from(SESSION_TABLE).update({
    certificate_code: certificate.code,
    certificate_metaobject_id: certificate.id,
    updated_at: new Date().toISOString(),
  }).eq("order_id", orderId).eq("order_number", orderNumber);
  if (error) throw new Error(error.message);
}

function uploadLiftCompatibleText(form: CustomisationForm, voiceStoragePath: string, details: { orderNumber?: string; product?: string; character?: string; salesChannel?: Order["salesChannel"]; certificateCode?: string } = {}) {
  const extension = voiceStoragePath.split(".").at(-1)?.replace(/[^a-z0-9]/gi, "") || "audio";
  const fileName = voiceBackupFileName({
    orderNumber: details.orderNumber || "",
    character: details.character || "",
    salesChannel: details.salesChannel,
  }, extension);
  const voiceLink = `${appUrl}/api/customisation/audio-download?path=${encodeURIComponent(voiceStoragePath)}&filename=${encodeURIComponent(fileName)}`;
  return [
    details.orderNumber ? `Order Id: #${details.orderNumber}` : "",
    `Product: ${details.product || "Meaningful Plushie"}`,
    details.certificateCode ? `Certificate Code: ${details.certificateCode}` : "",
    `Name: ${form.plushName}`,
    `Gender: ${form.gender}`,
    `Born On: ${form.birthDate}`,
    `Birthplace: ${form.birthPlace}`,
    `Favourite Person: ${form.favouritePerson}`,
    `Belongs To: ${form.belongsTo}`,
    `Meaningful Note: ${form.meaningfulNote}`,
    `Meaningful Message: ${voiceLink}`,
  ].filter(Boolean).join("\n");
}

async function fulfilmentOrderForSession(session: Pick<SessionRow, "fulfilment_order_id" | "order_number">) {
  const client = serviceClient();
  const query = session.fulfilment_order_id
    ? client.from("fulfilment_orders").select("id,data").eq("id", session.fulfilment_order_id).maybeSingle()
    : client.from("fulfilment_orders").select("id,data").eq("order_number", session.order_number || "").maybeSingle();
  const { data, error } = await query;
  if (error || !data?.data || typeof data.data !== "object") return null;
  return data.data as Order;
}

async function applySubmittedSessionToFulfilmentOrder(fulfilmentOrderId: string, form: CustomisationForm, voiceStoragePath: string, certificateCode = "") {
  const client = serviceClient();
  const { data, error } = await client.from("fulfilment_orders").select("data").eq("id", fulfilmentOrderId).maybeSingle();
  if (error || !data?.data || typeof data.data !== "object") return;
  const order = data.data as Order;
  const now = new Date().toISOString();
  const updated: Order = {
    ...order,
    status: "new_order",
    plushName: form.plushName,
    plushGender: form.gender,
    plushBirthDate: form.birthDate,
    plushBirthPlace: form.birthPlace,
    plushFavouritePerson: form.favouritePerson,
    plushBelongsTo: form.belongsTo,
    meaningfulNote: form.meaningfulNote,
    meaningfulMessage: `supabase-storage:${voiceStoragePath}`,
    certificateCode: certificateCode || order.certificateCode,
    idWebsiteLink: certificateCode ? `https://meaningfulplushies.com/pages/certificate/${certificateCode}` : order.idWebsiteLink,
    voiceUploadStatus: "received",
    updatedAt: now,
    statusHistory: [...(order.statusHistory ?? []), {
      id: `${order.id}-customisation-${now}`,
      status: "new_order",
      changedAt: now,
      changedBy: "Customer",
      note: "Customisation submitted through secure link.",
    }],
  };
  const { error: updateError } = await client.from("fulfilment_orders").update({ status: updated.status, updated_at: now, data: updated }).eq("id", fulfilmentOrderId);
  if (updateError) throw new Error(updateError.message);
}

export { customisationSessionIds } from "./customisation-links";

/**
 * Last-resort recovery for a storefront checkout where Shopify has dropped
 * both the line-item property and cart attribute.  It is deliberately narrow:
 * only one submitted, unbound session may exist within the short checkout
 * window, and it must be the same product family.  Ambiguous sessions are
 * never guessed or attached.
 */
export async function recoverMissingSessionIdForOrder(input: {
  createdAt: string;
  orders: Order[];
}) {
  if (input.orders.length !== 1) return [];
  const createdAt = Date.parse(input.createdAt);
  if (!Number.isFinite(createdAt)) return [];

  // A customer can save their voice and spend a few minutes completing
  // checkout.  Shopify's order-created timestamp is therefore not always
  // within two minutes of the saved session.  Five minutes covers that normal
  // checkout delay; the exact-one-candidate requirement below still prevents
  // any ambiguous session from being attached.
  const startsAt = new Date(createdAt - 5 * 60_000).toISOString();
  const endsAt = new Date(createdAt + 2 * 60_000).toISOString();
  const expectedCharm = isPlushCharmOrder(input.orders[0]);
  const { data, error } = await serviceClient()
    .from(SESSION_TABLE)
    .select("id,form_data,voice_storage_path,completed_at")
    .eq("status", "submitted")
    .is("order_id", null)
    .is("fulfilment_order_id", null)
    .not("voice_storage_path", "is", null)
    .gte("completed_at", startsAt)
    .lte("completed_at", endsAt)
    .order("completed_at", { ascending: false })
    .limit(2);
  if (error) throw new Error(error.message);

  const candidates = ((data ?? []) as Array<Pick<SessionRow, "id" | "form_data" | "voice_storage_path" | "completed_at">>)
    .filter((session) => {
      const productType = String(session.form_data?.productType || "").toLowerCase();
      const sessionIsCharm = productType === "plush_charm" || productType === "snowy_charm";
      return Boolean(session.voice_storage_path) && sessionIsCharm === expectedCharm;
    });

  return candidates.length === 1 ? [candidates[0].id] : [];
}

/**
 * Retrieves completed "Complete it now" form data before the Shopify webhook
 * creates its certificate. This keeps the first saved metaobject complete,
 * rather than creating an empty certificate and relying on a later update.
 */
export async function submittedCustomisationsForSessionIds(sessionIds: string[]) {
  const ids = [...new Set(sessionIds.filter(Boolean))];
  if (!ids.length) return new Map<string, { form: CustomisationForm; voiceStoragePath: string; savedAt: string }>();
  const { data, error } = await serviceClient()
    .from(SESSION_TABLE)
    .select("id,status,form_data,voice_storage_path,completed_at,updated_at")
    .in("id", ids)
    .eq("status", "submitted");
  if (error) throw new Error(error.message);

  return new Map((data ?? []).flatMap((session) => {
    const formData = session.form_data && typeof session.form_data === "object" ? session.form_data as Record<string, unknown> : {};
    const form = normaliseCustomisationForm(formData) || (formData.productType === "plush_charm" ? emptyCustomisationForm() : null);
    const voiceStoragePath = String(session.voice_storage_path || "");
    return form && voiceStoragePath ? [[String(session.id), {
      form,
      voiceStoragePath,
      // Complete-now sessions record the exact customer save time here.
      // Older records fall back to their final session update time.
      savedAt: String(session.completed_at || session.updated_at || ""),
    }] as const] : [];
  }));
}

type CertificateReference = { code: string; id: string };

/**
 * Shopify Flow and the app are both triggered when Shopify creates an order.
 * When Flow owns certificate creation it can finish a few seconds after this
 * webhook, so wait briefly before treating its certificate as unavailable.
 */
async function flowCertificateForOrder(orderNumber: string) {
  for (const delay of [0, 2_000, 5_000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    const certificate = await certificateMetaobjectForOrder(orderNumber).catch(() => null);
    if (certificate) return certificate;
  }
  return null;
}

function submittedCertificateUpdate(session: SessionRow, form: CustomisationForm, voiceStoragePath: string, certificateCode: string, order?: Order) {
  if (!certificateCode) return Promise.resolve(false);
  return updateCertificateMetaobject({
    code: certificateCode,
    orderNumber: session.order_number || "",
    createdAt: session.completed_at || new Date().toISOString(),
    plushDetails: order?.product || order?.character,
    certificate: order ? certificateMediaForLineItem(order.product, order.character) : undefined,
    idName: form.plushName,
    gender: form.gender,
    bornOn: form.birthDate,
    birthplace: form.birthPlace,
    favouritePerson: form.favouritePerson,
    belongsTo: form.belongsTo,
    meaningfulNote: form.meaningfulNote,
    plushBackgroundBottom: plushBackgroundForMeaningfulNote(form.meaningfulNote),
    meaningfulMessage: `supabase-storage:${voiceStoragePath}`,
  });
}

export async function eligibleWebhookCustomisationOrders(orderId: string, orders: Order[], sessionIds: string[]) {
  if (!sessionIds.length && !orders.some(order => order.customisationSessionId)) return orders;
  const candidates = orders.map(order => sessionIdForOrder(order, orders, sessionIds));
  const ids = [...new Set(candidates.filter(Boolean))];
  if (!ids.length) return orders;
  const { data, error } = await serviceClient().from(SESSION_TABLE)
    .select("id,order_id,fulfilment_order_id,certificate_code,certificate_metaobject_id").in("id", ids);
  if (error) throw new Error(error.message);
  const sessions = new Map(data.map(session => [session.id, session]));
  return orders.map((order, index) => {
    const id = candidates[index];
    const session = sessions.get(id);
    const eligible = session
      && (!session.order_id || session.order_id === orderId)
      && (session.fulfilment_order_id ? session.fulfilment_order_id === order.id
        : candidates.indexOf(id) === candidates.lastIndexOf(id));
    const certificate = eligible ? linkedCertificate(session, order.certificateCode) : null;
    return { ...order, customisationSessionId: eligible ? id : undefined,
      ...(certificate?.code && !isPlushCharmOrder(order) ? {
        certificateCode: certificate.code,
        idWebsiteLink: `https://meaningfulplushies.com/pages/certificate/${certificate.code}`,
      } : {}),
    };
  });
}

export async function bindSessionsToOrders(input: {
  orderId: string;
  orderNumber: string;
  sessionIds: string[];
  orders: Order[];
  certificates?: Array<CertificateReference | null>;
  shopifyOrder?: Record<string, unknown>;
}) {
  if (!input.sessionIds.length) return input.orders;
  const client = serviceClient();
  const { data, error } = await client.from(SESSION_TABLE).select("*").in("id", input.sessionIds);
  if (error) throw new Error(error.message);
  const sessions = (data ?? []) as SessionRow[];
  const byId = new Map(sessions.map((session) => [session.id, session]));
  const sessionForOrder = (order: Order) => byId.get(sessionIdForOrder(order, input.orders, input.sessionIds));
  const assignedIds = new Set<string>();
  for (const order of input.orders) {
    const session = sessionForOrder(order);
    if (session && assignedIds.has(session.id)) throw new Error("One customisation session cannot be assigned to multiple fulfilment rows.");
    if (session) assignedIds.add(session.id);
    if (sessionIdForOrder(order, input.orders, input.sessionIds) && !session) {
      throw new Error("Customisation session was not found; order linking will be retried.");
    }
    if (session && ((session.order_id && session.order_id !== input.orderId)
      || (session.fulfilment_order_id && session.fulfilment_order_id !== order.id))) {
      throw new Error("Customisation session is already linked to a different order or line item.");
    }
  }
  const now = new Date().toISOString();
  const needsCertificate = input.orders.some((order) => {
    const session = sessionForOrder(order);
    if (!session) return false;
    const productType = session.form_data?.productType === "snowy_charm" ? "plush_charm" : String(session.form_data?.productType || order?.productType || "");
    return session.status === "submitted" && Boolean(order) && !isPlushCharmOrder({ ...order, productType });
  });
  const fallbackCertificate = !input.certificates?.length && needsCertificate
    ? await flowCertificateForOrder(input.orderNumber)
    : null;

  const updated = input.orders.map((order, index) => {
    const sessionId = sessionIdForOrder(order, input.orders, input.sessionIds);
    const session = byId.get(sessionId);
    if (!session) return order;
    const form = session.form_data || {};
    const submitted = session.status === "submitted";
    const plushCharm = isPlushCharmOrder({ ...order, productType: form.productType === "snowy_charm" ? "plush_charm" : String(form.productType || order.productType || "") });
    const certificate = linkedCertificate(session, order.certificateCode, input.certificates?.[index] || fallbackCertificate);
    const certificateCode = certificate.code;
    const vipDetails: BillyVipContact | undefined = form.billyVipContact
      ? JSON.parse(decryptToken(form.billyVipContact) || "null") || undefined : undefined;
    return {
      ...order,
      ...(vipDetails ? {
        customerName: order.customerName || vipDetails.name,
        phone: order.phone || vipDetails.phone,
        email: order.email || vipDetails.email,
        address: order.address || vipDetails.address,
      } : {}),
      customisationSessionId: sessionId,
      // A linked customisation changes the order payload. Mark it as newly
      // updated so browser and mobile caches retrieve the restored details.
      updatedAt: now,
      status: order.status !== "awaiting_customisation" && order.status !== "new_order"
        ? order.status : submitted ? "new_order" : "awaiting_customisation",
      // The Plush Charm storefront block records this on the session before
      // checkout. Keep it on the fulfilment order so packing can safely keep
      // charms separate from the classic plushies.
      productType: form.productType === "snowy_charm" ? "plush_charm" : String(form.productType || order.productType || ""),
      plushName: submitted ? form.plushName || order.plushName : order.plushName,
      plushGender: submitted ? form.gender || order.plushGender : order.plushGender,
      plushBirthDate: submitted ? form.birthDate || order.plushBirthDate : order.plushBirthDate,
      plushBirthPlace: submitted ? form.birthPlace || order.plushBirthPlace : order.plushBirthPlace,
      plushFavouritePerson: submitted ? form.favouritePerson || order.plushFavouritePerson : order.plushFavouritePerson,
      plushBelongsTo: submitted ? form.belongsTo || order.plushBelongsTo : order.plushBelongsTo,
      meaningfulNote: submitted ? form.meaningfulNote || order.meaningfulNote : order.meaningfulNote,
      meaningfulMessage: submitted && session.voice_storage_path ? `supabase-storage:${session.voice_storage_path}` : order.meaningfulMessage,
      certificateCode: certificateCode || order.certificateCode,
      // Audio-only Plush Charms have an Our Link instead of a birth
      // certificate. Never replace that link during session reconciliation.
      idWebsiteLink: submitted && certificateCode && !plushCharm ? `https://meaningfulplushies.com/pages/certificate/${certificateCode}` : order.idWebsiteLink,
      voiceUploadStatus: submitted && session.voice_storage_path ? "received" : "missing",
      statusHistory: session.fulfilment_order_id === order.id || (order.status !== "awaiting_customisation" && order.status !== "new_order")
        ? order.statusHistory : submitted
        ? [...order.statusHistory, { id: `${order.id}-customisation-${now}`, status: "new_order", changedAt: now, changedBy: "Customer", note: "Customisation submitted through secure link." }]
        : [...order.statusHistory, { id: `${order.id}-awaiting-${now}`, status: "awaiting_customisation", changedAt: now, changedBy: "Customer", note: "Customer chose to complete customisation later." }],
    } as Order;
  });

  const boundSessions = updated.map((order, index) => {
    const sessionId = sessionIdForOrder(order, input.orders, input.sessionIds);
    const session = byId.get(sessionId);
    if (!session) return null;
    const formData = { ...session.form_data, customisationPageUrl: customisationPageForOrder(order) };
    session.form_data = formData;
    session.order_id = input.orderId;
    session.order_number = input.orderNumber;
    session.fulfilment_order_id = order.id;
    const certificate = linkedCertificate(session, order.certificateCode, input.certificates?.[index] || fallbackCertificate);
    if (certificate.code) {
      session.certificate_code = certificate.code;
      session.certificate_metaobject_id = certificate.id || null;
    }
    return client.from(SESSION_TABLE).update({
      order_id: input.orderId,
      order_number: input.orderNumber,
      fulfilment_order_id: order.id,
      line_item_id: order.shopifyLineItemId || session.line_item_id || null,
      certificate_code: certificate?.code || session.certificate_code || null,
      certificate_metaobject_id: certificate?.id || session.certificate_metaobject_id || null,
      status: byId.get(sessionId)?.status === "submitted" ? "submitted" : "awaiting_customisation",
      form_data: formData,
      updated_at: now,
    }).eq("id", sessionId)
      .or(`order_id.is.null,order_id.eq.${input.orderId}`)
      .or(`fulfilment_order_id.is.null,fulfilment_order_id.eq.${order.id}`)
      .select("id");
  });
  const bindingResults = await Promise.all(boundSessions.filter((request) => request !== null));
  for (const result of bindingResults) {
    if (result.error) throw new Error(`Could not bind customisation session: ${result.error.message}`);
    if (result.data?.length !== 1) throw new Error("Customisation session binding changed concurrently; order linking will be retried.");
  }
  const currentMetafield = input.shopifyOrder && shopifyOrderMetafieldSnapshot(input.shopifyOrder);
  // An order has one legacy metafield. Multiple line-item sessions must not
  // take turns overwriting it and triggering another orders/updated delivery.
  const canWriteMetafield = !input.shopifyOrder || (assignedIds.size === 1 && currentMetafield !== undefined);
  await Promise.all(sessions.filter((session) => session.status === "submitted" && session.voice_storage_path).map(async (session) => {
    const form = normaliseCustomisationForm(session.form_data);
    if (!form || !session.voice_storage_path) return;
    const order = updated.find((order) => order.customisationSessionId === session.id);
    if (!order) return;
    const certificateCode = session.certificate_code || order?.certificateCode || "";
    await Promise.all([
      canWriteMetafield && setShopifyOrderMetafield(input.orderId, uploadLiftCompatibleText(form, session.voice_storage_path, {
        orderNumber: input.orderNumber,
        product: order?.product || "Meaningful Plushie",
        character: order?.character || "",
        salesChannel: order?.salesChannel,
        certificateCode,
      }), currentMetafield).catch(() => false),
      submittedCertificateUpdate(session, form, session.voice_storage_path, certificateCode, order).catch(() => false),
    ]);
  }));
  await Promise.all(sessions.filter((session) => assignedIds.has(session.id)).map((session) => sendCustomisationEmail(session).catch(() => false)));
  await Promise.all(sessions.filter((session) => assignedIds.has(session.id) && session.status === "submitted" && session.voice_storage_path).map((session) => backupVoiceToGoogleDrive(session, String(session.form_data?.plushName || "plushie")).catch(() => false)));
  return updated;
}

function googleDriveConfigured() {
  return Boolean(process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.GOOGLE_DRIVE_CLIENT_SECRET && process.env.GOOGLE_DRIVE_REFRESH_TOKEN && process.env.GOOGLE_DRIVE_BACKUP_FOLDER_ID);
}

async function googleDriveAccessToken() {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || "",
      refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN || "",
      grant_type: "refresh_token",
    }),
  });
  const payload = await response.json() as { access_token?: string };
  if (!response.ok || !payload.access_token) throw new Error("Google Drive connection could not be refreshed.");
  return payload.access_token;
}

export async function backupVoiceToGoogleDrive(session: SessionRow, plushName: string) {
  if (!session.voice_storage_path || session.google_drive_file_id || !googleDriveConfigured()) return false;
  const client = serviceClient();
  try {
    const { data: audio, error: downloadError } = await client.storage.from(AUDIO_BUCKET).download(session.voice_storage_path);
    if (downloadError || !audio) throw new Error(downloadError?.message || "Could not read the saved voice file.");
    const linkedOrder = await fulfilmentOrderForSession(session);
    const extension = session.voice_storage_path.split(".").at(-1)?.replace(/[^a-z0-9]/gi, "") || "audio";
    const fileName = voiceBackupFileName({
      orderNumber: linkedOrder?.orderNumber || session.order_number || "",
      character: linkedOrder?.character || plushName,
      salesChannel: linkedOrder?.salesChannel,
    }, extension);
    const token = await googleDriveAccessToken();
    const body = new FormData();
    body.append("metadata", new Blob([JSON.stringify({ name: fileName, parents: [process.env.GOOGLE_DRIVE_BACKUP_FOLDER_ID] })], { type: "application/json" }));
    body.append("file", audio, fileName);
    const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    const result = await response.json() as { id?: string; name?: string };
    if (!response.ok || !result.id) throw new Error("Google Drive rejected the backup upload.");
    const backedUpAt = new Date().toISOString();
    await client.from(SESSION_TABLE).update({
      google_drive_file_id: result.id,
      google_drive_file_name: result.name || fileName,
      google_drive_backed_up_at: backedUpAt,
      backup_error: null,
      updated_at: backedUpAt,
    }).eq("id", session.id);
    if (session.fulfilment_order_id) await replaceFulfilmentVoiceLink(session.fulfilment_order_id, `https://drive.google.com/open?id=${result.id}`);
    return true;
  } catch (error) {
    await client.from(SESSION_TABLE).update({ backup_error: error instanceof Error ? error.message : "Google Drive backup failed." }).eq("id", session.id);
    throw error;
  }
}

async function replaceFulfilmentVoiceLink(fulfilmentOrderId: string, meaningfulMessage: string) {
  const client = serviceClient();
  const { data } = await client.from("fulfilment_orders").select("data").eq("id", fulfilmentOrderId).maybeSingle();
  if (!data?.data || typeof data.data !== "object") return;
  const order = data.data as Order;
  const updatedAt = new Date().toISOString();
  await client.from("fulfilment_orders").update({ data: { ...order, meaningfulMessage, updatedAt }, updated_at: updatedAt }).eq("id", fulfilmentOrderId);
}

async function sendCustomisationEmail(session: SessionRow) {
  if (session.delivery_method !== "email" || session.link_sent_at || !session.contact_email || !session.token_cipher) return false;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CUSTOMISATION_EMAIL_FROM;
  const token = decryptToken(session.token_cipher);
  if (!apiKey || !from || !token) return false;
  const link = customerCustomisationLink(token, session.form_data?.customisationPageUrl);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [session.contact_email],
      subject: "Complete your Meaningful Plushie customisation",
      html: `<p>Thank you for your order.</p><p>Use this secure link to complete your plushie's birth certificate and upload the voice recording:</p><p><a href="${link}">Complete my customisation</a></p><p>This link expires in 30 days.</p>`,
    }),
  });
  if (!response.ok) throw new Error("Customisation email could not be sent.");
  await serviceClient().from(SESSION_TABLE).update({ link_sent_at: new Date().toISOString() }).eq("id", session.id);
  return true;
}

export async function sessionForFulfilmentOrder(fulfilmentOrderId: string) {
  const { data, error } = await serviceClient().from(SESSION_TABLE).select("*").eq("fulfilment_order_id", fulfilmentOrderId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as SessionRow | null;
}

/** Pending customer responses for the fulfilment workspace. Tokens are never returned here. */
export async function listPendingCustomisations(): Promise<PendingCustomisation[]> {
  const { data, error } = await serviceClient()
    .from(SESSION_TABLE)
    .select("fulfilment_order_id,delivery_method,contact_email,contact_phone,link_sent_at,expires_at")
    .eq("status", "awaiting_customisation")
    .not("fulfilment_order_id", "is", null);
  if (error) throw new Error(error.message);
  return (data ?? []).flatMap((session) => {
    const fulfilmentOrderId = String(session.fulfilment_order_id || "");
    const deliveryMethod = session.delivery_method === "email" ? "email" : session.delivery_method === "whatsapp" ? "whatsapp" : null;
    if (!fulfilmentOrderId || !deliveryMethod) return [];
    return [{
      fulfilmentOrderId,
      deliveryMethod,
      contact: String(deliveryMethod === "email" ? session.contact_email || "" : session.contact_phone || ""),
      linkSentAt: session.link_sent_at ? String(session.link_sent_at) : null,
      expiresAt: session.expires_at ? String(session.expires_at) : null,
    }];
  });
}

export function manualWhatsAppCustomisationLink(order: Order, session: SessionRow | null) {
  if (!session || session.delivery_method !== "whatsapp" || !session.contact_phone) return "";
  const phone = session.contact_phone.replace(/\D/g, "").replace(/^0/, "60");
  if (phone.length < 9) return "";
  const token = session.token_cipher ? decryptToken(session.token_cipher) : "";
  return token ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${order.customerName}, please complete your Meaningful Plushie customisation here: ${customerCustomisationLink(token, customisationPageForOrder(order))}`)}` : "";
}

export async function whatsappCustomisationLinkForOrder(order: Order) {
  const session = await sessionForFulfilmentOrder(order.id);
  return manualWhatsAppCustomisationLink(order, session);
}

/** A Gmail draft for staff to send the secure customisation link manually. */
export async function emailCustomisationLinkForOrder(order: Order) {
  const session = await sessionForFulfilmentOrder(order.id);
  if (!session || session.delivery_method !== "email" || !session.contact_email || !session.token_cipher) return "";
  const token = decryptToken(session.token_cipher);
  if (!token) return "";
  const name = order.customerName?.trim() || "there";
  const subject = "Complete your Meaningful Plushie customisation";
  const body = [
    `Hi ${name},`,
    "",
    "Thank you for your order! Please use this secure link to complete your plushie's birth certificate and upload the voice recording:",
    customerCustomisationLink(token, customisationPageForOrder(order)),
    "",
    "This link expires in 30 days.",
    "",
    "With love,",
    "Meaningful Plushies",
  ].join("\n");
  // A Gmail compose URL is reliable in the fulfilment workspace. `mailto:`
  // depends on a desktop email app being configured and can otherwise appear
  // to do nothing in Chrome.
  const compose = new URL("https://mail.google.com/mail/");
  compose.searchParams.set("view", "cm");
  compose.searchParams.set("fs", "1");
  compose.searchParams.set("to", session.contact_email);
  compose.searchParams.set("su", subject);
  compose.searchParams.set("body", body);
  return compose.toString();
}
