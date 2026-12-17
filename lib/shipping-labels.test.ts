import assert from "node:assert/strict";
import test from "node:test";

import { identifyShippingLabel } from "./shipping-labels.ts";
import { matchBatchLabel } from "./fulfilment-batches.ts";

test("finds the Shopify order in the J&T Remark field on the first PDF page", () => {
  assert.deepEqual(identifyShippingLabel("J&T EXPRESS #1737 Remark\uFF1A MONTHLY"), { source: "jnt", reference: "1737" });
});

test("finds J&T references when the remark label is written first", () => {
  assert.deepEqual(identifyShippingLabel("Remark: #1737"), { source: "jnt", reference: "1737" });
});

test("finds TikTok order IDs without mistaking the tracking barcode for the order", () => {
  assert.deepEqual(identifyShippingLabel("Order ID: 586066295596352590 Tracking: 680025563425511"), { source: "tiktok", reference: "586066295596352590" });
});

test("matches one parenthesised TikTok waybill to all items in that parcel only", () => {
  const id = "586066295596352590";
  const orders = [
    { orderNumber: "TT1000 " + id, salesChannel: "tiktok" },
    { orderNumber: "TT1000 " + id, salesChannel: "tiktok" },
    { orderNumber: "TT1001 586066295596352591", salesChannel: "tiktok" },
    { orderNumber: id, salesChannel: "shopify" },
  ] as const;
  for (const line of ["Order Id(\n" + id + "\n): 745", "Order ID (" + id + ")", "TT Order ID: " + id, "TTOrderID:" + id]) {
    const label = identifyShippingLabel("J&T 680025563425511 Return for Free! " + line);
    assert.ok(label);
    assert.deepEqual(label, { source: "tiktok", reference: id });
    assert.deepEqual(matchBatchLabel([...orders], label), orders.slice(0, 2));
  }
});

test("does not infer a TikTok order from tracking numbers or incomplete parentheses", () => {
  assert.equal(identifyShippingLabel("Tracking 680025563425511 Order Id( ): 745"), null);
  assert.equal(identifyShippingLabel("Order Id(586066295596352590"), null);
});
