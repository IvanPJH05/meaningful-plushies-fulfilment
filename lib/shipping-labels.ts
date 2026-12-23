export type ShippingLabelSource = "jnt" | "tiktok";

// The J&T Malaysia templates repeat the waybill beside several barcodes.
// Do not treat a phone number, an order reference or a partial scan as proof.
export function labelTrackingNumber(text: string): string | null {
  const label = identifyShippingLabel(text);
  if (!label) return null;
  const numbers = text.match(/\b(?:632\d{9}|680\d{12})\b/g) ?? [];
  const number = numbers[0];
  if (!number || number === label.reference || new Set(numbers).size !== 1) return null;
  if (!number.startsWith(label.source === "jnt" ? "632" : "680")) return null;
  if (numbers.length >= 2) return number;
  const explicit = text.match(/\b(?:tracking|waybill|awb)\s*(?:number|no\.?)?\s*[:：]?\s*(\d+)\b/i);
  return explicit?.[1] === number ? number : null;
}

export function identifyShippingLabel(text: string): { source: ShippingLabelSource; reference: string } | null {
  const compact = text.replace(/\s+/g, " ").trim();
  // TikTok's newer J&T template prints "Order Id( 123... ):" across PDF text runs.
  // Keep the ID anchored to its heading so the tracking barcode cannot match.
  const tikTokOrders = [...compact.matchAll(/order\s*id\s*[:：]?\s*(?:\(\s*(\d{8,})\s*\)|(\d{8,}))/gi)];
  const ids = new Set(tikTokOrders.map(match => match[1] || match[2]));
  if (ids.size > 1) return null;
  if (ids.size) return { source: "tiktok", reference: [...ids][0] };

  // J&T puts the Shopify order reference in its Remark field. Different J&T
  // templates put the word before or after the value, and some omit the space
  // between them, so accept each of those forms.
  const remarks = compact.matchAll(/(?:#\s*(\d{3,})\s*(?:remarks?|\u5907\u6ce8))|(?:(?:remarks?|\u5907\u6ce8)\s*[:\uFF1A-]?\s*#?\s*(\d{3,}))/gi);
  const references = new Set([...remarks].map(match => match[1] || match[2]));
  const reference = references.size === 1 ? [...references][0] : null;
  return reference ? { source: "jnt", reference } : null;
}
