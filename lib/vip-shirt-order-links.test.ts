import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {shirtPrintReference} from "./shirt-print-batch.ts";

test("VIP designs link only to one exact matching order item, stay linked through syncs, and reject ambiguous matches",async()=>{
 const db=new PGlite(),id=(n:number)=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema internal;
   create table fulfilment_orders(id text primary key,order_number text,data jsonb);
   create table creator_vip_invites(id uuid primary key,discount_code text,product_collection text);
   create table shirt_test_submissions(id uuid primary key,invite_hash text,character text);
   insert into creator_vip_invites values('${id(1)}','FREE-ONE','classics'),('${id(2)}','FREE-TWO','classics'),('${id(3)}','FREE-MULTI','classics'),('${id(4)}','FREE-TEST','classics');
   insert into shirt_test_submissions values('${id(1)}','creator-vip:${id(1)}','dinosaur');`);
  await db.exec(await readFile(new URL("../supabase/migrations/20261220173617_vip_shirt_order_links.sql",import.meta.url),"utf8"));
  const link=async(n:number)=>(await db.query<{fulfilment_order_id:string|null}>("select fulfilment_order_id from shirt_test_submissions where id=$1",[id(n)])).rows[0].fulfilment_order_id;
  assert.equal(await link(1),null);
  await db.exec(`insert into fulfilment_orders values('item-one','2169','{"discountCodes":["free-one"],"character":"BILLY"}');`);
  assert.equal(await link(1),"item-one");
  await db.exec(`update fulfilment_orders set data='{"discountCodeUsed":"FREE-CHANGED","character":"Billy"}' where id='item-one';`);
  assert.equal(await link(1),"item-one","Shopify sync cannot change an established shirt-order link");
  await db.exec(`insert into fulfilment_orders values('item-two','2170','{"discountCodes":"bad scalar","discountCodeUsed":"FREE-TWO","character":"Billy"}');
   insert into shirt_test_submissions values('${id(2)}','creator-vip:${id(2)}','dinosaur',null,null);`);
  assert.equal(await link(2),"item-two","Order-first and shirt-first arrivals both work");
  await db.exec(`insert into fulfilment_orders values('multi-1','2171','{"discountCodes":["FREE-MULTI"],"character":"Billy"}'),('multi-2','2171','{"discountCodes":["FREE-MULTI"],"character":"Billy"}');
   insert into shirt_test_submissions values('${id(3)}','creator-vip:${id(3)}','dinosaur',null,null);`);
  assert.equal(await link(3),null,"Never guess which plushie in a multi-item order owns a shirt");
  await db.exec(`insert into fulfilment_orders values('test-item','2172','{"discountCodes":["FREE-TEST"],"character":"Billy"}');
   insert into shirt_test_submissions values('${id(4)}','old-test-invite','dinosaur',null,null);`);
  assert.equal(await link(4),null,"A test reference must not become a VIP order link");
  await db.exec(`update fulfilment_orders set data='{"discountCodes":["FREE-OTHER-MULTI"],"character":"Billy"}' where id='multi-2';`);
  assert.equal(await link(3),"multi-1","A formerly ambiguous design links after the data is resolved");
  const access=(await db.query(`select has_function_privilege('anon','public.refresh_vip_shirt_order_links()','execute') anon,has_function_privilege('authenticated','public.refresh_vip_shirt_order_links()','execute') authenticated,has_function_privilege('service_role','public.refresh_vip_shirt_order_links()','execute') service`)).rows[0];
  assert.deepEqual(access,{anon:false,authenticated:false,service:true});
 }finally{await db.close();}
});
test("cutting-margin labels include the confirmed order and unique shirt reference",()=>{
 assert.equal(shirtPrintReference({id:"9f95d889-8a74-4408-b333-90a5fa869056",creator:true,orderNumber:"#2169"}),"ORDER #2169 | VIP-9F95D8898A7");
 assert.equal(shirtPrintReference({id:"9f95d889-8a74-4408-b333-90a5fa869056"}),"TEST-9F95D8898A7");
});
