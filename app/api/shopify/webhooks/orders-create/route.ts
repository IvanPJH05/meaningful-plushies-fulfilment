import { mobileServiceClient } from "../../../../../lib/mobile-api";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

import { shopifyLinePersonalization, shopifyOrderToFulfilmentOrders } from "../../../../../lib/importer";
import { isVoiceRecordingReference, preferVoiceRecording } from "../../../../../lib/batch-audio-source";
import { isPlushCharmOrder } from "../../../../../lib/plush-charm";
import { addMissingOurLinks } from "../../../../../lib/our-link";
import { bindSessionsToOrders, customisationSessionIds, eligibleWebhookCustomisationOrders, recoverMissingSessionIdForOrder, submittedCustomisationsForSessionIds } from "../../../../../lib/customisation";
import { sendMetaPurchaseEvents } from "../../../../../lib/meta-capi";
import { isMetaPurchaseExpired } from "../../../../../lib/meta-purchase-time";
import { certificateMediaForLineItem, certificateMetaobjectForOrder, cleanShopifyOrderNumber, createCertificateMetaobject, fetchShopifyOrder, flowCertificateCode, objectValue, plushBackgroundForMeaningfulNote, shopifyMetafieldValue, textValue, uploadLiftCertificateFields } from "../../../../../lib/shopify-orders";
import { fetchMetaCapiSettings, fetchSharedOrders, fetchSharedOrdersByOrderNumber, insertSharedActivity, markManualOrderUsedByDiscountCode, upsertSharedOrders } from "../../../../../lib/supabase";
import type { Order } from "../../../../../lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

function verifyShopifyHmac(rawBody: string, hmacHeader: string | null) {
  // Store-managed webhooks use their per-webhook signing secret, while
  // webhooks registered by this Shopify app use the app client secret. Both
  // are first-party Shopify deliveries and can reach this route.
  const secrets = [process.env.SHOPIFY_WEBHOOK_SECRET, process.env.SHOPIFY_CLIENT_SECRET].filter(Boolean) as string[];
  if (!secrets.length) return true;
  if (!hmacHeader) return false;

  const received = Buffer.from(hmacHeader, "utf8");
  return secrets.some((secret) => {
    const expected = Buffer.from(createHmac("sha256", secret).update(rawBody, "utf8").digest("base64"), "utf8");
    return expected.length === received.length && timingSafeEqual(expected, received);
  });
}

function looksLikePersonalizedPlushie(order: Record<string, unknown>) {
  const lineItems = order.lineItems ?? order.line_items ?? "";
  return /meaningful plushie|build your meaningful plushie|plushie/i.test(JSON.stringify(lineItems));
}

function appliedDiscountCodes(order: Record<string, unknown>) {
  const discountApplications = order.discountApplications;
  const nodes = discountApplications && typeof discountApplications === "object" && "nodes" in discountApplications
    ? (discountApplications as { nodes?: unknown[] }).nodes
    : [];
  return (Array.isArray(nodes) ? nodes : [])
    .map((node) => node && typeof node === "object" && "code" in node ? textValue((node as { code?: unknown }).code) : "")
    .filter(Boolean);
}

function certificateFieldsForLineItem(lineItem: Record<string, unknown>, uploadLiftFormData: string) {
  const line = shopifyLinePersonalization(lineItem);
  const metafield = uploadLiftCertificateFields(uploadLiftFormData);
  return {
    ...metafield,
    idName: line.plushName || metafield.idName,
    gender: line.gender || metafield.gender,
    bornOn: line.bornOn || metafield.bornOn,
    birthplace: line.birthplace || metafield.birthplace,
    favouritePerson: line.favouritePerson || metafield.favouritePerson,
    belongsTo: line.belongsTo || metafield.belongsTo,
    meaningfulNote: line.meaningfulNote || metafield.meaningfulNote,
    meaningfulMessage: preferVoiceRecording(line.meaningfulMessage, metafield.meaningfulMessage),
  };
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!verifyShopifyHmac(rawBody, request.headers.get("x-shopify-hmac-sha256"))) {
    return json(401, { ok: false, error: "Invalid Shopify webhook signature." });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Invalid Shopify webhook JSON." });
  }

  try {
    const db = mobileServiceClient();
    // Import the sale immediately. Waiting for a delayed optional metafield can
    // make Shopify time out and retry the webhook, leaving the order absent.
    // Line-item properties and later updates still enrich the saved order.
    const payloadSessionIds = customisationSessionIds(payload);
    const fullOrder = await fetchShopifyOrder(payload, request);
    const uploadLiftFormData = shopifyMetafieldValue(fullOrder) || shopifyMetafieldValue(payload);
    let sessionIds = [...new Set([...payloadSessionIds, ...customisationSessionIds(fullOrder)])];
    const syncedNumber = cleanShopifyOrderNumber(
      textValue(fullOrder.name)
      || textValue(fullOrder.order_number)
      || textValue(payload.name)
      || textValue(payload.order_number),
    );
    const existing = await fetchSharedOrdersByOrderNumber(syncedNumber, db);
    const importedOrders = shopifyOrderToFulfilmentOrders(fullOrder, uploadLiftFormData, existing, "Shopify");
    let ordersToSave = importedOrders.filter((order) => order.orderNumber === syncedNumber);
    const createdAt = textValue(fullOrder.createdAt) || new Date().toISOString();
    // Shopify occasionally drops dynamic product properties during checkout.
    // In that case recover only an unambiguous session saved within the very
    // short checkout window; never guess if more than one could belong here.
    if (!sessionIds.length) {
      sessionIds = await recoverMissingSessionIdForOrder({ createdAt, orders: ordersToSave });
    }
    const orderId = textValue(fullOrder.id) || textValue(payload.admin_graphql_api_id) || textValue(payload.id);
    ordersToSave = await eligibleWebhookCustomisationOrders(orderId, ordersToSave, sessionIds);
    sessionIds = [...new Set(ordersToSave.flatMap(order => order.customisationSessionId ? [order.customisationSessionId] : []))];
    const submittedCustomisations = await submittedCustomisationsForSessionIds(sessionIds);
    const shopifyLines = Array.isArray(fullOrder.lineItems) ? fullOrder.lineItems : [];
    const shopifyLinesById = new Map(shopifyLines.map(line => [textValue(objectValue(line).id), line]));
    const orderLineItems = ordersToSave.map((order, index) => shopifyLinesById.get(order.shopifyLineItemId || "") ?? shopifyLines[index]);
    // The storefront saves this same form data as Shopify line-item properties.
    // Read those first: they arrive with the webhook and do not depend on a
    // separate session lookup or delayed order metafield.
    const certificateFieldsByLine = ordersToSave.map((_, index) => certificateFieldsForLineItem(
      objectValue(orderLineItems[index] ?? orderLineItems[0]),
      uploadLiftFormData,
    ));
    ordersToSave = ordersToSave.map((order, index) => {
      const certificateFields = certificateFieldsByLine[index] ?? {};
      return {
        ...order,
        plushName: certificateFields.idName || order.plushName,
        plushGender: certificateFields.gender || order.plushGender,
        plushBirthDate: certificateFields.bornOn || order.plushBirthDate,
        plushBirthPlace: certificateFields.birthplace || order.plushBirthPlace,
        plushFavouritePerson: certificateFields.favouritePerson || order.plushFavouritePerson,
        plushBelongsTo: certificateFields.belongsTo || order.plushBelongsTo,
        meaningfulNote: certificateFields.meaningfulNote || order.meaningfulNote,
        meaningfulMessage: preferVoiceRecording(certificateFields.meaningfulMessage, order.meaningfulMessage),
        voiceUploadStatus: order.voiceUploadStatus === "checked" || !isVoiceRecordingReference(certificateFields.meaningfulMessage)
          ? order.voiceUploadStatus : "received",
      };
    });
    // Plush Charms are audio-only products. They receive an Our Link address,
    // never a birth certificate. Classic plushies continue through the
    // certificate flow below without any change.
    // Reading every order includes historical media and is unnecessary for a
    // classic plushie. Restrict that expensive read to the small subset of
    // new Plush Charm orders that genuinely need a Charm sales sequence.
    ordersToSave = await addMissingOurLinks(ordersToSave, "Shopify webhook");
    const saveOrdersBeforeRetryingCertificates = async (error: unknown): Promise<never> => {
      // Shopify will retry certificate work. Keep the sale available to fulfilment meanwhile.
      await upsertSharedOrders(ordersToSave, { syncSales: false }, db);
      throw error;
    };
    const hasCertificateLines = looksLikePersonalizedPlushie(fullOrder) && ordersToSave.some(order => !isPlushCharmOrder(order));
    const existingCertificate = hasCertificateLines && ordersToSave.some(order => !isPlushCharmOrder(order) && !order.certificateCode)
      ? await certificateMetaobjectForOrder(syncedNumber).catch(saveOrdersBeforeRetryingCertificates)
      : null;
    const certificates = hasCertificateLines
      ? await Promise.all(ordersToSave.map((order, index) => {
        if (isPlushCharmOrder(order)) return null;
        const lineItem = objectValue(orderLineItems[index]);
        const lineItemTitle = textValue(lineItem.title);
        const lineItemVariantTitle = textValue(lineItem.variantTitle);
        const certificateFields = certificateFieldsByLine[index] ?? {};
        // Shopify's order payload can omit the character from the title. The
        // saved fulfilment order retains it, so include that as a matching hint
        // to keep the certificate picture aligned with the selected plushie.
        const characterHint = order.character || order.product;
        const sessionId = order.customisationSessionId || "";
        const submitted = submittedCustomisations.get(sessionId);
        return createCertificateMetaobject({
          orderNumber: syncedNumber,
          createdAt,
          // Existing records always keep their original code; a new one uses
          // the order number plus a seven-digit random suffix.
          code: order.certificateCode || existingCertificate?.code || flowCertificateCode(syncedNumber),
          plushDetails: lineItemTitle || lineItemVariantTitle || characterHint,
          certificate: certificateMediaForLineItem(`${lineItemTitle} ${characterHint}`, `${lineItemVariantTitle} ${characterHint}`),
          // The importer can already have the note even when Shopify's line
          // properties or the session lookup are delayed. Use that same final
          // fallback here, otherwise the certificate gets its note but no
          // matching bottom background (as happened for order #1609).
          plushBackgroundBottom: plushBackgroundForMeaningfulNote(submitted?.form.meaningfulNote || certificateFields.meaningfulNote || order.meaningfulNote || ""),
          ...certificateFields,
          // The importer has already normalized the line-item properties into
          // the fulfilment order. Keep it as the final fallback so certificate
          // creation cannot lose fields when Shopify returns an incomplete
          // custom-attribute shape on a webhook retry.
          idName: submitted?.form.plushName || certificateFields.idName || order.plushName,
          gender: submitted?.form.gender || certificateFields.gender || order.plushGender,
          bornOn: submitted?.form.birthDate || certificateFields.bornOn || order.plushBirthDate,
          birthplace: submitted?.form.birthPlace || certificateFields.birthplace || order.plushBirthPlace,
          favouritePerson: submitted?.form.favouritePerson || certificateFields.favouritePerson || order.plushFavouritePerson,
          belongsTo: submitted?.form.belongsTo || certificateFields.belongsTo || order.plushBelongsTo,
          meaningfulNote: submitted?.form.meaningfulNote || certificateFields.meaningfulNote || order.meaningfulNote,
          meaningfulMessage: submitted?.voiceStoragePath ? `supabase-storage:${submitted.voiceStoragePath}` : preferVoiceRecording(certificateFields.meaningfulMessage, order.meaningfulMessage),
        });
      })).catch(saveOrdersBeforeRetryingCertificates)
      : [];
    if (certificates.some(Boolean)) {
      ordersToSave = ordersToSave.map((order, index) => {
        const certificate = certificates[index];
        return certificate ? {
          ...order,
          certificateCode: certificate.code,
          idWebsiteLink: `https://meaningfulplushies.com/pages/certificate/${certificate.code}`,
        } : order;
      });
    }
    if (sessionIds.length && ordersToSave.length) {
      ordersToSave = await bindSessionsToOrders({
        orderId,
        orderNumber: syncedNumber,
        sessionIds,
        orders: ordersToSave,
        certificates,
        shopifyOrder: fullOrder,
      });
    }

    // The webhook's only critical job is to save the customer order. Sales
    // journals and commission reports are calculated separately; running
    // them here can exceed Postgres's statement timeout and make Shopify
    // retry an otherwise valid order.
    await upsertSharedOrders(ordersToSave, { syncSales: false }, db);
    const redeemedCodes = [...new Set(ordersToSave.flatMap(order => [
      ...(order.discountCodes ?? []), order.discountCodeUsed ?? "",
    ]).map(code => code.trim().toUpperCase()).filter(Boolean))];
    if (redeemedCodes.length) {
      const { error } = await db.from("creator_vip_invites")
        .update({ redeemed_at: new Date().toISOString() })
        .in("discount_code", redeemedCodes).is("redeemed_at", null);
      if (error) throw error;
    }
    for (const code of appliedDiscountCodes(fullOrder)) {
      await markManualOrderUsedByDiscountCode(
        code,
        textValue(fullOrder.id) || textValue(payload.admin_graphql_api_id),
        textValue(fullOrder.name) || textValue(payload.name),
      );
    }
    if (ordersToSave.some(order => !isMetaPurchaseExpired(order)) && !ordersToSave.some(order => order.metaCapiSentAt)) {
      try {
        const metaSettings = await fetchMetaCapiSettings();
        await sendMetaPurchaseEvents({
          orders: ordersToSave,
          shopifyOrder: fullOrder,
          settings: metaSettings,
          source: "shopify_webhook",
          request,
          db,
        });
      } catch (error) {
        console.error("Meta CAPI purchase event failed after Shopify webhook import", error);
      }
    }
    await insertSharedActivity({
      id: `shopify-order-${Date.now()}`,
      orderNumber: ordersToSave[0]?.orderNumber,
      action: "Shopify order imported",
      detail: `${ordersToSave.length} fulfilment order${ordersToSave.length === 1 ? "" : "s"} saved from Shopify order-created webhook.`,
      actor: "Shopify",
      createdAt: new Date().toISOString(),
    });

    return json(200, { ok: true, saved: ordersToSave.length });
  } catch (error) {
    console.error("Shopify order webhook failed", error);
    return json(500, {
      ok: false,
      error: error instanceof Error ? error.message : "Shopify order could not be saved.",
    });
  }
}
