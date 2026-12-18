import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";

test("camera-free packing requires the same order, live paired NFC, full shipping label, and staff access",async()=>{
 const db=new PGlite(),actor="00000000-0000-4000-8000-000000000001";
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema internal;
   create table fulfilment_orders(id text primary key,data jsonb,status text);
   create table production_items(order_id text,batch_id uuid);
   create table production_batches(id uuid);
   create table nfc_cards(id bigint,order_id text,status text);
   create table bc_v2_certificates(code text,order_ref text,item_key text,status text);
   create function bc_v2_require_staff(actor uuid) returns void language plpgsql as $$begin if actor is distinct from '${actor}'::uuid then raise exception 'Staff required';end if;end;$$;
   create function internal.production_scan_matches(o public.fulfilment_orders,barcode text) returns boolean language sql as $$select barcode='MPI-'||o.id$$;
   create function production_scanner_pack(actor uuid,order_id text,barcode text) returns void language sql as $$update public.fulfilment_orders set status='packed' where id=order_id$$;
   insert into fulfilment_orders values('test','{"trackingNumber":"6322-0372 5770"}','issue');
   insert into nfc_cards values(100001,'test','assigned');
   insert into bc_v2_certificates values('123456','test','test','active');`);
  await db.exec(await readFile(new URL("../supabase/migrations/20261218074601_optional_camera_shipping_scan.sql",import.meta.url),"utf8"));
  const finish=(card="NFC-100001",tracking="632203725770",barcode="MPI-test",staff=actor)=>db.query("select packing_station_finish_without_video($1,$2,$3,$4,$5)",[staff,"test",barcode,card,tracking]);
  await assert.rejects(finish("NFC-100001","632203725771"),/shipping-label/);
  await assert.rejects(finish("NFC-100001","725770"),/shipping-label/);
  await assert.rejects(finish("NFC-100001","632203725770","MPI-other"),/order barcode/);
  await assert.rejects(finish("NFC-100001","632203725770","MPI-test","00000000-0000-4000-8000-000000000099"),/Staff required/);
  await db.exec("update nfc_cards set order_id='other'");
  await assert.rejects(finish(),/NFC card no longer matches/);
  assert.equal((await db.query<{status:string}>("select status from fulfilment_orders")).rows[0].status,"issue");
  await db.exec("update nfc_cards set order_id='test'");
  await finish();await finish(); // Idempotent retry after a lost response.
  assert.equal((await db.query<{status:string}>("select status from fulfilment_orders")).rows[0].status,"packed");
  await db.exec("update fulfilment_orders set status='issue'");
  await finish("123456");
  assert.equal((await db.query<{status:string}>("select status from fulfilment_orders")).rows[0].status,"packed");
  await assert.rejects(finish("invalid"),/valid NFC/);
  const access=(await db.query(`select has_function_privilege('anon','public.packing_station_finish_without_video(uuid,text,text,text,text)','execute') anon,has_function_privilege('authenticated','public.packing_station_finish_without_video(uuid,text,text,text,text)','execute') authenticated,has_function_privilege('service_role','public.packing_station_finish_without_video(uuid,text,text,text,text)','execute') service`)).rows[0];
  assert.deepEqual(access,{anon:false,authenticated:false,service:true});
 }finally{await db.close();}
});
