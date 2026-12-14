import {NextResponse} from "next/server";
import {context,failure,PairingError,headers,summary} from "@/lib/certificate-cards-server";
import {certificateCardCode} from "@/lib/certificate-pairing";
import {batchSchedule,matchesProductionBarcode} from "@/lib/production-tracking";
export const runtime="nodejs";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(request:Request){try{
 const {client,actor}=await context(request);const url=new URL(request.url);const id=url.searchParams.get("batch");
 let scanOrder = url.searchParams.get("scanOrder");
 const barcode = url.searchParams.get("scanBarcode")?.trim();
 if (barcode && !scanOrder) {
  const value = barcode.replace(/^MP-?/i,"").replace(/^#/,"");
  if (!/^[a-z0-9 -]{1,80}$/i.test(value)) return NextResponse.json({item:null},{headers});
  const query = client.from("fulfilment_orders").select("id,order_number");
  const result = /^MPI-/i.test(barcode) ? await query.ilike("id",barcode.slice(4)).limit(2)
    : /^TT\d+$/i.test(value) ? await query.ilike("order_number",value+" %").limit(20)
    : await query.or("id.ilike."+value+",order_number.ilike."+value).limit(20);
  if(result.error)throw result.error;
  const matches=result.data.filter(row=>matchesProductionBarcode({id:row.id,orderNumber:row.order_number},barcode));
  if(matches.length>1)throw new PairingError("This barcode matches multiple items. Scan the individual packing slip barcode.");
  scanOrder=matches[0]?.id ?? null;
  if(!scanOrder)return NextResponse.json({item:null},{headers});
 }
 if (scanOrder) {
  const [order, item, card] = await Promise.all([
   client.from("fulfilment_orders").select("id,order_number,data").eq("id",scanOrder).maybeSingle(),
   client.from("production_items").select("*").eq("order_id",scanOrder).maybeSingle(),
   client.from("nfc_cards").select("id").eq("order_id",scanOrder).eq("status","assigned").maybeSingle(),
  ]);
  if(order.error || item.error || card.error) throw order.error || item.error || card.error;
  if(!order.data) throw new PairingError("Order not found.");
  const fullOrder = {...order.data.data, id:order.data.id, orderNumber:order.data.order_number};
  return NextResponse.json({item: item.data
   ? {...item.data, nfc_paired:Boolean(card.data), order:fullOrder}
   : {id:scanOrder, order_id:scanOrder, stage:"received", playback_only:true, nfc_paired:Boolean(card.data), order:fullOrder}}, {headers});
 }
 if (url.searchParams.has("scannerQueue")) {
  const queue = [];
  for(let offset=0;;offset+=200) {
   const result=await client.from("production_items")
    .select("id,order_id,stage,issue,production_batches(batch_number),fulfilment_orders(order_number,plush_name:data->>plushName)")
    .eq("disposition","active").in("stage",["at_tailor","returned","audio_passed"])
    .order("id").range(offset,offset+199);
   if(result.error)throw result.error;
   queue.push(...result.data);
   if(result.data.length<200)break;
  }
  return NextResponse.json({queue},{headers});
 }
 const card = url.searchParams.get("nfc");
 if (card !== null) {
  if (!/^NFC-\d{6,12}$/i.test(card)) throw new PairingError("Scan a valid NFC card barcode.");
  const {data,error}=await client.from("nfc_cards").select("status,programmed_at,order_id").eq("id",Number(card.slice(4))).maybeSingle();
  if(error)throw error;
  if(!data)throw new PairingError("NFC card not found.");
  if(data.status==="assigned") {
   if(url.searchParams.get("packingProof")==="1" && (!url.searchParams.get("orderId") || data.order_id===url.searchParams.get("orderId"))) return NextResponse.json({ok:true},{headers});
   throw new PairingError("This NFC card is already activated.");
  }
  if(data.status!=="available")throw new PairingError("This NFC card is voided.");
  if(!data.programmed_at)throw new PairingError("This NFC card has not been programmed.");
  return NextResponse.json({ok:true},{headers});
 }
 if(url.searchParams.has("candidates")){
  const day=url.searchParams.get("day")||"";batchSchedule(day);
  const {data:members,error:memberError}=await client.from("production_items").select("order_id,disposition,deferred_until,issue");if(memberError)throw memberError;
  const {data:existingBatchOrders,error:batchOrdersError}=await client.from("fulfilment_batch_orders").select("order_id");if(batchOrdersError)throw batchOrdersError;
  const deferred=(members||[]).filter(m=>m.disposition==="deferred"&&m.deferred_until<=day);const used=new Set([...(members||[]).filter(m=>!deferred.includes(m)).map(m=>m.order_id),...(existingBatchOrders||[]).map(m=>m.order_id)]);
  const {data,error}=await client.from("fulfilment_orders").select("id,order_number,updated_at,data").eq("status","new_order").order("order_number").limit(1000);if(error)throw error;
  const orders=(data||[]).filter(r=>!used.has(r.id)).slice(0,200).map(r=>({id:r.id,...r.data as object,productionCarryover:deferred.find(m=>m.order_id===r.id)?.issue||null}));return NextResponse.json({orders},{headers});
 }
 if (!id) {
  const { data, error } = await client.from("production_batches")
   .select("*,production_items(stage,issue,disposition,carried_issue)")
   .order("production_date", { ascending: false })
   .order("batch_number", { ascending: false })
   .limit(60);
  if (error) throw error;
  return NextResponse.json({ batches: data }, { headers });
 }
 if(!uuid.test(id))throw new PairingError("Invalid batch.");
 const {data:batch,error:batchError}=await client.from("production_batches").select("*").eq("id",id).single();if(batchError)throw batchError;
 const {data:items,error}=await client.from("production_items").select("*").eq("batch_id",id).order("order_id");if(error)throw error;
 const ids=(items||[]).map(i=>i.order_id);
 const {data:orders,error:orderError}=await client.from("fulfilment_orders").select("id,data").in("id",ids);if(orderError)throw orderError;
 const {data:events,error:eventError}=await client.from("production_events").select("*,dashboard_accounts(display_name)").in("item_id",(items||[]).map(i=>i.id)).order("created_at",{ascending:false}).limit(3000);if(eventError)throw eventError;
 const {data:paired,error:pairError}=await client.from("nfc_cards").select("order_id").in("order_id",ids).eq("status","assigned");
 if(pairError)throw pairError;
 const pairedIds=new Set(paired?.map(card=>card.order_id));
 if(items.some(i=>i.disposition==="active" && ["received","labels_printed"].includes(i.stage))) {
  const {data,error}=await client.rpc("production_checklist",{p_actor:actor,p_batch:id,p_action:"read",p_expected:""});
  if(error)throw new PairingError(error.message,409);
  const active=items.filter(i=>i.disposition==="active");
  if(active.length!==Object.keys(data.versions).length || active.some(i=>data.versions[i.id]!==i.version))
    throw new PairingError("The batch changed. Refresh to load the latest orders.",409);
  batch.checklist={current:data.current,saved:data.saved};
 }
 return NextResponse.json({batch,items:(items||[]).map(i=>({...i,nfc_paired:pairedIds.has(i.order_id),order:orders?.find(o=>o.id===i.order_id)?.data||{}})),events:(events||[]).map(e=>({...e,actorName:(e.dashboard_accounts as unknown as {display_name:string})?.display_name}))},{headers});
 }catch(error){return failure(error);}}
export async function POST(request:Request){try{
 const {client,actor,session}=await context(request);const raw=await request.text();if(raw.length>40000)throw new PairingError("Request too large.");const body=JSON.parse(raw);
 if(body.action==="scanner_pack" || body.action==="scanner_pair") {
  if(typeof body.orderId!=="string" || !body.orderId || body.orderId.length>200 || typeof body.orderBarcode!=="string" || body.orderBarcode.length>512) throw new PairingError("Scan a valid order barcode.");
  let result;
  if(body.action==="scanner_pack") {
   result=await client.rpc("production_scanner_pack",{p_actor:actor,p_order:body.orderId,p_barcode:body.orderBarcode});
  } else {
   const card=String(body.cardCode||"").trim().toUpperCase();
   if(!/^NFC-\d{6,12}$/.test(card) && !/^\d{6}$/.test(card)) throw new PairingError("Scan a valid NFC card barcode.");
   let details=null;
   if(!card.startsWith("NFC-")) {
    const {data:row,error}=await client.from("fulfilment_orders").select("id,order_number,updated_at,data").eq("id",body.orderId).single();
    if(error || !row) throw new PairingError("Order not found.");
    details=summary(row as Parameters<typeof summary>[0]).fields;
   }
   result=await client.rpc("production_scanner_pair",{p_actor:actor,p_order:body.orderId,p_barcode:body.orderBarcode,p_card:card,p_details:details});
  }
  if(result.error) throw new PairingError(result.error.message,409);
  return NextResponse.json({ok:true},{headers});
 }
 if(body.action==="create"){
  if(session.role!=="admin")throw new PairingError("Only admins can close production batches.",403);
  batchSchedule(body.day);if(!uuid.test(body.id||"")||!Array.isArray(body.orderIds)||body.orderIds.length<1||body.orderIds.length>200||body.orderIds.some((id:unknown)=>typeof id!=="string"||id.length>200))throw new PairingError("Choose the orders for this batch.");
  const {data:assigned,error:assignedError}=await client.from("fulfilment_batch_orders").select("order_id").in("order_id",body.orderIds);if(assignedError)throw assignedError;if(assigned?.length)throw new PairingError("An order is already in Batch Fulfilment. Finish it there before starting another production cycle.",409);
  const {data:rows,error:rowsError}=await client.from("fulfilment_orders").select("status,data").in("id",body.orderIds);if(rowsError)throw rowsError;
  if(rows?.length!==body.orderIds.length||rows.some(r=>r.status!=="new_order"))throw new PairingError("Only New Order items can begin production. Refresh and review the selection.",409);
  if(body.pickupDate)batchSchedule(body.pickupDate);
  const {data,error}=await client.rpc("production_create_batch",{p_actor:actor,p_id:body.id,p_day:body.day,p_order_ids:body.orderIds,p_pickup:body.pickupDate||null});if(error)throw new PairingError(error.message,409);return NextResponse.json({id:data},{headers});
 }
 if(body.action==="checklist"){
  if(!uuid.test(body.batchId||"") || !["voice","tags","packing","close"].includes(body.task) ||
    typeof body.expected!=="string" || !/^[a-f0-9]{32}$/.test(body.expected))throw new PairingError("Refresh your batch checklist.");
  const {error}=await client.rpc("production_checklist",{p_actor:actor,p_batch:body.batchId,p_action:body.task,p_expected:body.expected});
  if(error)throw new PairingError(error.message,409);
  return NextResponse.json({ok:true},{headers});
 }
 if(body.action==="pair_labels"){
 if(!uuid.test(body.batchId||""))throw new PairingError("Choose a batch.");
 if(!Array.isArray(body.labels)||!body.labels.length||body.labels.length>200||new Set(body.labels.map((l:{orderId:string})=>l.orderId)).size!==body.labels.length)throw new PairingError("Invalid label selection.");
 for(const label of body.labels){if(!label||typeof label.orderId!=="string"||typeof label.fileName!=="string"||!["jnt","tiktok"].includes(label.source)||!Number.isInteger(label.version))throw new PairingError("Invalid label.");const url=new URL(label.url);if(url.origin!==new URL(request.url).origin||!/^\/media-assets\/[a-f0-9]{64}\/original$/.test(url.pathname))throw new PairingError("Invalid label URL.");}

 const {error}=await client.rpc("production_prepare_labels",{p_actor:actor,p_batch:body.batchId,p_action:"labels",p_payload:{labels:body.labels}});if(error)throw new PairingError(error.message,409);return NextResponse.json({ok:true},{headers});
 }
 if(["audio_complete","labels_printed_all","labels_printed","collected","delivered","at_tailor"].includes(body.action))throw new PairingError("Refresh the page and use Close batch on the batch checklist to start sewing.",409);
 if(!uuid.test(body.itemId||"")||!Number.isInteger(body.version))throw new PairingError("Select a production item.");
 if(body.action==="delivered"&&session.role!=="admin")throw new PairingError("Delivery confirmation is admin only until courier updates are connected.",403);
 let details=null,code=null,orderUpdated=null;
 if(body.action==="packed"||body.action==="audio_passed"){
  if(body.action==="packed")code=/^NFC-\d{6,12}$/i.test(String(body.cardCode||"").trim())?String(body.cardCode).trim().toUpperCase():certificateCardCode(String(body.cardCode||""));
  const {data:item}=await client.from("production_items").select("order_id").eq("id",body.itemId).single();if(!item)throw new PairingError("Item not found.");
  const {data:row}=await client.from("fulfilment_orders").select("id,order_number,updated_at,data").eq("id",item.order_id).single();if(!row)throw new PairingError("Order not found.");
  if(!matchesProductionBarcode({id:row.id,orderNumber:row.order_number},String(body.orderBarcode||"")))throw new PairingError("Scan this order barcode before its certificate card.");
  if(body.action==="packed"&&!code?.startsWith("NFC-"))details=summary(row as Parameters<typeof summary>[0]).fields;orderUpdated=row.updated_at;
 }
 const {error}=await client.rpc("production_record_step",{p_actor:actor,p_item:body.itemId,p_version:body.version,p_action:body.action,p_note:String(body.note||"").slice(0,1000),p_card:code,p_details:details,p_order_updated:orderUpdated});
 if(error)throw new PairingError(error.message,409);return NextResponse.json({ok:true},{headers});
 }catch(error){return failure(error);}}
