import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("daily batch requires current voice, tags, real labels, confirmed printing and explicit closure", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create table production_batches(id uuid primary key);
      create table production_items(id uuid primary key default gen_random_uuid(),batch_id uuid,order_id text,
        stage text default 'received',version int default 1,disposition text default 'active',issue text default '');
      create table fulfilment_orders(id text primary key,order_number text,data jsonb);
      create function bc_v2_require_staff(uuid) returns void language plpgsql as $$begin return; end$$;
      create function production_prepare_labels(uuid,uuid,text,jsonb) returns void language plpgsql as $$
      begin
        update production_items set stage='labels_printed',version=version+1
        where batch_id=$2 and disposition='active' and stage='received' and version=($4->'versions'->>id::text)::int;
      end$$;
      create function production_record_step(uuid,uuid,int,text,text) returns void language plpgsql as $$
      begin
        update production_items set stage=$4 where id=$2 and stage='labels_printed' and version=$3;
        if not found then raise exception 'Bad handoff'; end if;
      end$$;
      insert into production_batches values(gen_random_uuid());
      insert into fulfilment_orders values('a','123','{"paymentProcessor":"COD","meaningfulMessage":"one"}'),
        ('b','TT123','{"salesChannel":"tiktok","tikTokFileDataUrl":"two"}'),('c','456','{}');
      insert into production_items(batch_id,order_id) select b.id,o.id from production_batches b cross join fulfilment_orders o;
      update production_items set disposition='deferred' where order_id='c';
    `);
    await db.exec(await readFile(new URL("../supabase/migrations/20261214164150_daily_batch_checklist.sql", import.meta.url),"utf8"));
    type State = { current: Record<string,string>; saved: Record<string,string> };
    const action = async (task = "read", hash = "") => (await db.query<{state:State}>(
      "select production_checklist(gen_random_uuid(),id,$1,$2) state from production_batches", [task,hash])).rows[0].state;
    const initial = await action();
    await action("voice",initial.current.voice);
    await action("tags",initial.current.tags);
    await assert.rejects(action("packing",initial.current.packing),/Attach every/);
    await db.exec(`update fulfilment_orders set data=data||'{"shippingLabelUrl":"pdf"}'::jsonb where id='b'`);
    await assert.rejects(action("close",initial.current.packing),/Attach every/);
    await db.exec(`update fulfilment_orders set data=data||'{"shippingLabelUrl":"cod.pdf"}'::jsonb where id='a'`);
    await db.exec(await readFile(new URL("../supabase/migrations/20261223075000_shipping_label_tracking.sql", import.meta.url),"utf8"));
    await assert.rejects(action("packing",(await action()).current.packing),/verify tracking/);
    await db.exec(`update fulfilment_orders set data=data||'{"trackingNumber":"632123456789"}'::jsonb where id='a';
      update fulfilment_orders set data=data||'{"trackingNumber":"680123456789012"}'::jsonb where id='b'`);
    const paired=await action();
    assert.equal(paired.saved.voice,paired.current.voice);
    assert.equal(paired.saved.tags,paired.current.tags);
    await assert.rejects(action("packing",initial.current.packing),/Orders changed/);
    await assert.rejects(action("close",paired.current.packing),/incomplete/);
    await action("packing",paired.current.packing);
    await db.exec(`update fulfilment_orders set data=data||'{"meaningfulMessage":"new"}'::jsonb where id='a'`);
    await assert.rejects(action("close",paired.current.packing),/incomplete/);
    await action("voice",(await action()).current.voice);
    await db.exec("update production_items set issue='review' where order_id='b'");
    await assert.rejects(action("close",paired.current.packing),/issues/);
    await db.exec("update production_items set issue='' where order_id='b'");
    const stages=async()=> (await db.query<{stage:string}>("select stage from production_items order by order_id")).rows.map(i=>i.stage);
    assert.deepEqual(await stages(),["received","received","received"]);
    await action("close",paired.current.packing);
    assert.deepEqual(await stages(),["at_tailor","at_tailor","received"]);
    await assert.rejects(action("close",paired.current.packing),/no longer open/);
  } finally { await db.close(); }
});
