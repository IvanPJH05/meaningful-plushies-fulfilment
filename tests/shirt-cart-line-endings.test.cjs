const {test}=require('node:test');
const assert=require('node:assert/strict');
const variants=[
 ['VIP Billy',require('../public/billy-customise/cart.js')],
 ['shirt customiser',require('../public/shirt-test/customisation-cart.js')],
];
const session='05d90b86-be4b-41d3-bd3a-8d300c2bf910';
const design='48ca7851-cd31-4547-b798-798e245308af';
const clone=value=>JSON.parse(JSON.stringify(value));
function fixture(){return {
 item:{id:42535929217095,quantity:1,properties:{customisation_session_id:session,Name:'QA','Meaningful Note':'A meaningful\nmoment\r\nTogether\ragain'}},
 shirt:{variantId:50099395887175,draft:{designId:design,layout:'meaningful-mini-tee-placement-v8',plushieName:'QA',establishedYear:'2026',backStyle:'custom',backMessage:'First line\nSecond line',customBackSize:4,front:{png:new Blob(['original PNG'],{type:'image/png'})}},printFile:new File(['original PDF'],'qa-print.pdf',{type:'application/pdf'}),printReference:'VIP-QA-PRINT'},
};}
function shopify({mutate,partial}={}){
 let cart={items:[],attributes:{}},addCalls=0;
 return {get addCalls(){return addCalls;},get cart(){return cart;},async fetch(url,options={}){
  if(url.endsWith('/cart/add.js')){
   addCalls++;
   // Real multipart serialization, like the browser/Shopify boundary: CRLF
   // replaces LF in text fields without changing the text a shopper sees.
   const form=await new Request('https://qa.example/cart/add.js',{method:'POST',body:options.body}).formData();
   const lines=[{properties:{}},{properties:{}}];
   for(const [key,value]of form){
    const m=/^items\[(\d)\]\[(id|quantity|properties)\](?:\[([^\]]+)\])?$/.exec(key);
    assert.ok(m);const line=lines[Number(m[1])];
    if(m[2]==='properties')line.properties[m[3]]=typeof value==='string'?value:`https://cdn.shopify.com/uploads/${value.name}`;
    else line[m[2]]=Number(value);
   }
   cart.items=lines.map(line=>({...line,variant_id:line.id}));
   mutate?.(cart);if(partial)cart.items.pop();
  }else if(url.endsWith('/cart/update.js'))cart.attributes=JSON.parse(options.body).attributes;
  return {ok:true,json:async()=>clone(cart)};
 }};
}
for(const [name,api]of variants){
 test(`${name}: real multipart line endings survive add, final verification and retry`,async()=>{
  const {item,shirt}=fixture(),store=shopify();
  await api.ensureCheckoutReady(item,store.fetch,'/ms',shirt);
  assert.equal(store.cart.items[1].properties['Back message'],'First line\r\nSecond line');
  assert.equal(store.cart.items[0].properties['Meaningful Note'],'A meaningful\r\nmoment\r\nTogether\r\nagain');
  await api.ensureCheckoutReady(item,store.fetch,'/ms',shirt);
  assert.equal(store.addCalls,1);assert.equal(store.cart.items.length,2);
  assert.equal(store.cart.attributes.mp_customisation_session_id,session);
 });
 for(const [issue,mutate]of [
  ['changed back text',c=>c.items[1].properties['Back message']='Different text'],
  ['changed certificate note',c=>c.items[0].properties['Meaningful Note']='Different note'],
  ['wrong shirt design',c=>c.items[1].properties._mp_shirt_design='wrong'],
  ['wrong customisation session',c=>c.items[1].properties.customisation_session_id='wrong'],
  ['missing photo',c=>delete c.items[1].properties['Shirt photo']],
  ['different quantity',c=>c.items[1].quantity=2],
 ])test(`${name}: still blocks ${issue}`,async()=>{
  const {item,shirt}=fixture(),store=shopify({mutate});
  await assert.rejects(api.ensureCheckoutReady(item,store.fetch,'/',shirt),/could not verify/);
 });
 test(`${name}: still blocks an incomplete plushie and shirt pair`,async()=>{
  const {item,shirt}=fixture(),store=shopify({partial:true});
  await assert.rejects(api.ensureCheckoutReady(item,store.fetch,'/',shirt),/could not verify/);
 });
}
test('VIP Billy: still requires the uploaded print PDF',async()=>{
 const {item,shirt}=fixture(),store=shopify({mutate:c=>delete c.items[1].properties['Shirt print PDF']});
 await assert.rejects(variants[0][1].ensureCheckoutReady(item,store.fetch,'/',shirt),/could not verify/);
});
