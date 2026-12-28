import test from "node:test";
import assert from "node:assert/strict";
import { writePackingCharm } from "./charm-packing.ts";
import { packingOrderItem } from "./packing-station.ts";

test("Shopify and TikTok charm scans are per item and expose no private fields",()=>{
  const rows=[
    {id:"2189-1",order_number:"2189",productType:"plush_charm",remark:"private"},
    {id:"2189-2",order_number:"2189",product:"Classic plushie",remark:"private"},
    {id:"tiktok-1",order_number:"TT1628 588010157851117554",product:"Meaningful Plush Charms | Personalised Keychain"},
    {id:"snowy",order_number:"snowy",productType:"snowy_charm"}
  ];
  for(const r of rows){
    const item=packingOrderItem(rows,"MPI-"+r.id);
    assert.equal(item?.plushCharm,r.id!=="2189-2");
    assert.ok(!JSON.stringify(item).includes("private"));
  }
});

const order={orderId:"2189-1",orderBarcode:"MPI-2189-1"};
const uid="04010203040506";
const details={cardCode:"NFC-100803",url:"https://meaningfulplushies.com/apps/closer/n/"+"a".repeat(32),password:"TEST"};
function setup(verified=true){
  const controller=new AbortController();
  const steps:string[]=[],actions:string[]=[];
  const taps=["DEADBEEF",null,null,uid];
  const reader:typeof fetch=async(url,options)=>{
    if(String(url).endsWith("/card-present")){
      assert.ok(taps.length);
      return Response.json({ok:true,uid:taps.shift()});
    }
    assert.equal(url,"http://127.0.0.1:17654/write-camera");
    const payload=JSON.parse(String(options?.body));
    assert.deepEqual(payload,{uid,url:details.url,label:details.cardCode,password:details.password});
    actions.push("write");
    return Response.json({ok:true,verified});
  };
  const request=async(body:object)=>{
    const p=body as Record<string,unknown>;
    assert.equal(p.uid,uid);assert.equal(p.orderId,order.orderId);
    actions.push(String(p.action));
    if(p.action==="prepareCharm")return details;
    assert.equal(p.cardCode,details.cardCode);assert.equal(p.verified,true);
    return {cardCode:details.cardCode,paired:true};
  };
  const run=(api=request,fetcher=reader)=>writePackingCharm(order,controller.signal,s=>steps.push(s),api,fetcher,async()=>{});
  return {controller,actions,steps,request,reader,run};
}
test("requires removal, a fresh tap, same-chip verification, and saved pairing",async()=>{
  const s=setup();
  assert.equal(await s.run(),details.cardCode);
  assert.deepEqual(s.steps,["remove","tap","writing","saving"]);
  assert.deepEqual(s.actions,["prepareCharm","write","verifyCharm"]);
});
test("an unverified write never saves the pairing",async()=>{
  const s=setup(false);
  await assert.rejects(s.run(),/could not verify/);
  assert.deepEqual(s.actions,["prepareCharm","write"]);
});
test("cancelling during preparation never writes to the next parcel",async()=>{
  const s=setup();
  await assert.rejects(s.run(async b=>{s.controller.abort();return s.request(b);}),{name:"AbortError"});
  assert.deepEqual(s.actions,["prepareCharm"]);
});
test("reader offline, chip swapped or wrong pairing must block shipping",async()=>{
  const s=setup();
  await assert.rejects(s.run(s.request,async()=>{throw Error("offline");}),/Windows NFC Helper/);
  await assert.rejects(s.run(s.request,async(url,opt)=>opt?.method==="POST"?Response.json({ok:false,error:"Card changed"}):s.reader(url,opt)),/Card changed/);
  assert.deepEqual(s.actions,["prepareCharm"]);
  const b=setup();
  await assert.rejects(b.run(async body=>({...await b.request(body),...("verified" in body?{cardCode:"NFC-999999"}:{})})),/not confirmed/);
});
