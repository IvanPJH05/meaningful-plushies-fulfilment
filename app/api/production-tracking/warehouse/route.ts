import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { nfcCardUrl } from "@/lib/nfc-cards";
import { context, failure, headers, PairingError } from "../../../../lib/certificate-cards-server";
import { packingOrderProjection, packingOrderItem } from "../../../../lib/packing-station";
import { GET as lookup, POST as pair } from "../../mobile/packing/route";

export const runtime = "nodejs";
export const preferredRegion = "icn1";

// Reuse the existing read-only barcode resolution and gated NFC pairing.
// Lookup and pairing leave the stage unchanged. Explicit camera-free completion
// below requires the paired card and matching shipping label before marking Packed.
export async function GET(request: Request) {
  if (new URL(request.url).searchParams.has("scanBarcode")) return lookup(request);
  try {
    const { client } = await context(request);
    const cursor=new URL(request.url).searchParams.get("after")||"";
    if(cursor.length>200)throw new PairingError("Invalid audio order list.");
    // Daily Production's scanner queue is driven by production_items.stage,
    // not the older fulfilment status. Include both workflows and keyset-page
    // their union so neither source truncates or hides the other.
    let legacy=client.from("fulfilment_orders").select(packingOrderProjection)
      .eq("status", "sent_for_sewing").order("id", { ascending: true }).limit(101);
    let sewing=client.from("production_items").select("order_id,batch_id")
      .eq("disposition","active").in("stage",["at_tailor","returned","audio_passed"])
      .order("order_id",{ascending:true}).limit(101);
    if(cursor){legacy=legacy.gt("id",cursor);sewing=sewing.gt("order_id",cursor);}
    const [old,queue]=await Promise.all([legacy,sewing]);
    if(old.error||queue.error)throw old.error||queue.error;
    const ids=queue.data.map(item=>item.order_id);
    const batchOrders=ids.length?await client.from("fulfilment_orders").select(packingOrderProjection).in("id",ids):{data:[],error:null};
    if(batchOrders.error)throw batchOrders.error;
    const merged=new Map<string,Record<string,unknown>>();
    for(const row of [...old.data,...batchOrders.data])merged.set(String(row.id),row);
    const all=[...merged.values()].sort((a,b)=>String(a.id)<String(b.id)?-1:String(a.id)>String(b.id)?1:0),data=all.slice(0,100);
    const more=all.length>100||old.data.length===101||queue.data.length===101;
    return NextResponse.json({ items: data.map(row=>({...packingOrderItem([row],"MPI-"+row.id),batchId:queue.data.find(item=>item.order_id===row.id)?.batch_id||""})),nextCursor:more&&data.length?data[data.length-1].id:null }, { headers });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  // Keep the tablet's existing pairing protocol unchanged.
  try {
    const raw=await request.clone().text();
    if(raw.length>5000)throw new PairingError("Invalid packing request.");
    const body=JSON.parse(raw);
    if(body.action==="prepareCharm"||body.action==="verifyCharm"){
      const {client,actor}=await context(request);
      const verify=body.action==="verifyCharm";
      if(typeof body.orderId!=="string"||!body.orderId||body.orderId.length>200||
         typeof body.orderBarcode!=="string"||!body.orderBarcode||body.orderBarcode.length>200||
         typeof body.uid!=="string"||!/^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/.test(body.uid)||
         (verify&&(body.verified!==true||typeof body.cardCode!=="string"||!/^NFC-\d{6,12}$/.test(body.cardCode))))
        throw new PairingError("Scan a charm and tap its NFC card.");
      const password=process.env.NFC_SHARED_CARD_PASSWORD?.trim();
      if(!verify&&(!password||!/^[A-Z0-9]{4}$/.test(password)))
        throw new PairingError("The NFC writer password is not configured. Contact the administrator.",503);
      const {data,error}=await client.rpc("packing_charm_tap",{
        p_actor:actor,p_order:body.orderId,p_barcode:body.orderBarcode,
        p_chip:createHash("sha256").update(body.uid).digest("hex"),
        p_verified_card:verify?Number(body.cardCode.slice(4)):null
      });
      if(error)throw new PairingError(error.message,409);
      const cardCode="NFC-"+data.cardId;
      if(verify && (data.paired!==true||cardCode!==body.cardCode))throw new PairingError("Tap the same charm again.",409);
      return NextResponse.json(verify?{cardCode,paired:true}:{cardCode,url:nfcCardUrl(data.token),password},{headers});
    }
    if(body.action==="pair"){
      const {client}=await context(request);
      if(typeof body.orderId!=="string"||typeof body.orderBarcode!=="string")throw new PairingError("Scan the order first.");
      const {data,error}=await client.from("fulfilment_orders").select(packingOrderProjection).eq("id",body.orderId).single();
      if(error||!data)throw new PairingError("Order not found.");
      if(packingOrderItem([data],body.orderBarcode)?.plushCharm)throw new PairingError("Tap this charm on the NFC reader instead of scanning a sticker.",409);
    }
    if(body.action!=="finishWithoutVideo")return pair(request);
    const {client,actor}=await context(request);
    if(body.recordVideo!==false||typeof body.orderId!=="string"||!body.orderId||body.orderId.length>200||typeof body.orderBarcode!=="string"||!body.orderBarcode||body.orderBarcode.length>512||typeof body.trackingNumber!=="string"||!/^[A-Z0-9]{6,40}$/.test(body.trackingNumber)||typeof body.cardCode!=="string"||!/^(NFC-\d{6,12}|\d{6})$/.test(body.cardCode))throw new PairingError("Scan the order, NFC card and matching shipping label.");
    const result=await client.rpc("packing_station_finish_without_video",{p_actor:actor,p_order:body.orderId,p_barcode:body.orderBarcode,p_card:body.cardCode,p_tracking:body.trackingNumber});
    if(result.error)throw new PairingError(result.error.message,409);
    return NextResponse.json({ok:true,paired:true,packed:true},{headers});
  }catch(error){return failure(error);}
}
