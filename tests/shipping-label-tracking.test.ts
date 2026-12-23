import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { identifyShippingLabel, labelTrackingNumber } from "../lib/shipping-labels.ts";

test("extracts only unambiguous J&T waybills from individual pages", () => {
  assert.equal(labelTrackingNumber("632123456789 632123456789 #1234 Remark："), "632123456789");
  assert.equal(labelTrackingNumber("COD 632123456789 632123456789 Remarks: #1234"), "632123456789");
  assert.equal(labelTrackingNumber("680123456789123 680123456789123 Order Id( 587123456789123456 ):"), "680123456789123");
  assert.equal(labelTrackingNumber("Tracking No. 632123456789 Remark: #1234"), "632123456789");
  for (const text of ["Remarks: #1234", "632123456789 Remark: #1234",
    "632123456789 632123456789 632999999999 Remark: #1234",
    "632123456789 632123456789 Remark: #1234 Remark: #1235",
    "632123456789 632123456789 Order Id(587123456789123456)",
    "Order ID: 587123456789123456 Phone: 601234567890"]) {
    assert.equal(labelTrackingNumber(text), null);
  }
});

test("label and tracking commit together, survive stale edits and reject conflicts", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create table fulfilment_orders (id text primary key, order_number text, data jsonb);
      create table production_batches(id uuid primary key);
      insert into fulfilment_orders values ('a','1234','{"salesChannel":"shopify","paymentProcessor":"COD"}'),
        ('b','1235','{}'),('c','TT1000 587123456789123456','{"salesChannel":"tiktok"}');`);
    for (const migration of ["20261214164150_daily_batch_checklist.sql","20261223075000_shipping_label_tracking.sql"]) {
      await db.exec(await readFile(new URL("../supabase/migrations/"+migration,import.meta.url),"utf8"));
    }
    const read = async (id:string) => (await db.query<{data:Record<string,string>}>("select data from fulfilment_orders where id=$1",[id])).rows[0].data;
    async function pair(id:string, key:string, text:string) {
      const hash = key.repeat(64);
      const label = identifyShippingLabel(text)!;
      await db.query("insert into shipping_label_pages values($1,$2,$3,$4) on conflict do nothing",
        [hash,label.source,label.reference,labelTrackingNumber(text)]);
      await db.query("update fulfilment_orders set data=data||$1::jsonb where id=$2",
        [JSON.stringify({shippingLabelSource:label.source,shippingLabelUrl:"https://shop.example/media-assets/"+hash+"/original"}),id]);
    }
    const page = "632123456789 632123456789 Remarks: #1234";
    await assert.rejects(pair("b","a",page),/different order/);
    await assert.rejects(pair("b","b","Remark: #1235"),/No verified tracking/);
    assert.equal((await read("b")).shippingLabelUrl,undefined);
    await pair("a","a",page);
    assert.equal((await read("a")).trackingNumber,"632123456789");
    await db.exec(`update fulfilment_orders set data=data||'{"trackingNumber":"","courier":""}'::jsonb where id='a'`);
    const saved = await read("a");
    assert.equal(saved.trackingNumber,"632123456789");
    assert.equal(saved.courier,"J&T");
    assert.equal(saved.paymentProcessor,"COD");
    await assert.rejects(pair("a","c","632999999999 632999999999 #1234 Remark"),/Tracking conflict/);
    assert.deepEqual(await read("a"),saved);
    await pair("c","d","680123456789123 680123456789123 Order Id( 587123456789123456 ):");
    assert.equal((await read("c")).trackingNumber,"680123456789123");
  } finally { await db.close(); }
});
