import { trackingCode } from "./warehouse-packing.ts";

type LabelOrder = { address?: string; shippingLabelUrl?: string; trackingNumber?: string };

// The delivery country is the last component of the imported address.
// Keep in sync with production_singapore_insert in the batch migration.
export function needsSingaporeInsert(order: LabelOrder) {
  return !order.shippingLabelUrl?.trim() &&
    /(?:^|[,\n])\s*(?:singapore|sg)(?:[\s,]+[0-9]{6})?[\s.]*$/i.test(order.address ?? "");
}

export function batchLabelReady(order: LabelOrder) {
  return needsSingaporeInsert(order) || Boolean(order.shippingLabelUrl?.trim() && trackingCode(order.trackingNumber));
}
