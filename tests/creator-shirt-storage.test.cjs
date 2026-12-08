const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=readFileSync(path.join(__dirname,'../public/billy-customise/cart.js'),'utf8');
const designId='48ca7851-cd31-4547-b798-798e245308af';
const sessionId='05d90b86-be4b-41d3-bd3a-8d300c2bf910';
function containsBlob(value){return value instanceof Blob||Boolean(value&&typeof value==='object'&&!(value instanceof ArrayBuffer)&&Object.values(value).some(containsBlob));}
function storage({writeError,abortError}={}){
 const records=new Map(),writes=[];let closed=0;
 const db={createObjectStore(){},close(){closed++;},transaction(){
  const tx={error:abortError,objectStore(){return {
   put(value,key){
    if(writeError)throw writeError;
    if(containsBlob(value))throw new DOMException('Error preparing Blob/File data to be stored in object store','UnknownError');
    writes.push(value);if(!abortError)records.set(key,structuredClone(value));
    const request={result:key};queueMicrotask(()=>abortError?tx.onabort?.():tx.oncomplete?.());return request;
   },
   get(key){const request={result:structuredClone(records.get(key))};queueMicrotask(()=>tx.oncomplete?.());return request;}
  };}};return tx;
 }};
 return {records,writes,get closed(){return closed;},indexedDB:{open(){const request={result:db};queueMicrotask(()=>request.onsuccess());return request;}}};
}
function page(db){
 const window={indexedDB:db.indexedDB,Blob,File};
 vm.runInNewContext(source,{window,ArrayBuffer,FormData,URLSearchParams,URL,Blob,File,console});
 return window.MPCustomisationCart;
}
function shirt(){return {
 draft:{version:1,productId:'creator-shirt-demo',designId,layout:'meaningful-mini-tee-placement-v8',plushieName:'QA',establishedYear:'2026',backStyle:'property',backMessage:'PROPERTY OF\nQA',front:{width:100,height:100,png:new Blob([new Uint8Array([137,80,78,71,0,255,42])],{type:'image/png'})}},
 printFile:new File(['%PDF-1.7\nOriginal print artwork\n%%EOF'],'billy-shirt-print.pdf',{type:'application/pdf',lastModified:123456789}),
 printReference:'VIP-QA-PRINT',duration:'5',discounts:['FREE-QA','VIP-SHIRT-QA','VIP-SHIP-QA']
};}
async function equalBytes(a,b){assert.deepEqual(Buffer.from(await a.arrayBuffer()),Buffer.from(await b.arrayBuffer()));}

test('saves on a browser that rejects every Blob/File and restores original bytes after navigation',async()=>{
 const db=storage(),first=page(db),input=shirt();
 await first.saveCreatorShirt(designId,input);
 assert.equal(containsBlob(db.writes[0]),false);
 assert.ok(db.writes[0].draft.front.png.bytes instanceof ArrayBuffer);
 const restored=await page(db).loadCreatorShirt(designId);
 assert.ok(restored.draft.front.png instanceof Blob);assert.ok(restored.printFile instanceof File);
 await equalBytes(input.draft.front.png,restored.draft.front.png);await equalBytes(input.printFile,restored.printFile);
 assert.equal(restored.printFile.name,input.printFile.name);assert.equal(restored.printFile.type,'application/pdf');assert.equal(restored.printFile.lastModified,123456789);
 assert.equal(restored.draft.front.png.type,'image/png');assert.equal(restored.printReference,input.printReference);
 assert.deepEqual([...restored.discounts],input.discounts);assert.equal(restored.duration,'5');
 assert.equal(input.printFile instanceof File,true);assert.equal(db.closed,2);
});

test('updates the same design with the selected duration and discount bundle',async()=>{
 const db=storage(),api=page(db),input=shirt();
 await api.saveCreatorShirt(designId,{draft:input.draft,printFile:input.printFile});
 await api.saveCreatorShirt(designId,input);
 const restored=await page(db).loadCreatorShirt(designId);
 assert.equal(db.records.size,1);assert.equal(restored.duration,'5');assert.equal(restored.discounts.length,3);
 await equalBytes(restored.printFile,input.printFile);
});

test('continues reading existing records made before binary serialization',async()=>{
 const db=storage(),input=shirt();db.records.set(designId,input);
 const restored=await page(db).loadCreatorShirt(designId);
 assert.equal(restored.draft.designId,designId);await equalBytes(restored.draft.front.png,input.draft.front.png);await equalBytes(restored.printFile,input.printFile);
});

test('rejects a synchronous IndexedDB write failure and closes the database instead of hanging',async()=>{
 const error=new DOMException('Storage is full','QuotaExceededError'),db=storage({writeError:error});
 await assert.rejects(page(db).saveCreatorShirt(designId,shirt()),error);assert.equal(db.closed,1);
});

test('rejects an aborted transaction without recording a successful save',async()=>{
 const error=new DOMException('Transaction aborted','UnknownError'),db=storage({abortError:error});
 await assert.rejects(page(db).saveCreatorShirt(designId,shirt()),error);assert.equal(db.records.size,0);assert.equal(db.closed,1);
});

test('restored photo and PDF are uploaded with the same plushie, shirt and fulfilment references',async()=>{
 const db=storage(),input=shirt();await page(db).saveCreatorShirt(designId,input);
 const api=page(db),restored=await api.loadCreatorShirt(designId);
 let items=[],attributes={},upload;
 const fetcher=async(url,options={})=>{
  if(url.endsWith('/cart/add.js')){
   upload=options.body;const added=[{properties:{}},{properties:{}}];
   for(const [key,value] of upload.entries()){
    const m=/^items\[(\d)\]\[(id|quantity|properties)\](?:\[([^\]]+)\])?$/.exec(key);assert.ok(m);
    const line=added[Number(m[1])];
    if(m[2]==='properties')line.properties[m[3]]=typeof value==='string'?value:'https://cdn.shopify.com/uploads/'+value.name;
    else line[m[2]]=Number(value);
   }
   items=added.map(line=>({...line,variant_id:line.id}));
  }else if(url.endsWith('/cart/update.js'))attributes=JSON.parse(options.body).attributes;
  return {ok:true,json:async()=>({items,attributes})};
 };
 const item={id:42535942094919,quantity:1,properties:{customisation_session_id:sessionId}};
 await api.ensureCheckoutReady(item,fetcher,'/ms',{...restored,variantId:50099395887175});
 const png=upload.get('items[1][properties][Shirt photo]'),pdf=upload.get('items[1][properties][Shirt print PDF]');
 await equalBytes(png,input.draft.front.png);await equalBytes(pdf,input.printFile);
 assert.equal(pdf.name,'billy-shirt-print.pdf');assert.equal(items[0].properties._mp_shirt_design,designId);
 assert.equal(items[1].properties._mp_shirt_design,designId);assert.equal(items[1].properties['Shirt print reference'],'VIP-QA-PRINT');
 assert.equal(items[1].properties.customisation_session_id,sessionId);assert.equal(attributes.mp_customisation_session_id,sessionId);
});
