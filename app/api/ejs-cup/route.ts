import {createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {Invalid,render,validate,printArtwork} from '@/lib/ejs-artwork';
import {isDashboardAdmin} from '@/lib/manual-order-intakes';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
const bucket='ejs-cup-prints',table='ejs_cup_prints';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'};
const json=(data:unknown,status=200)=>Response.json(data,{status,headers});
const error=(status:number,message:string)=>json({error:message},status);
const reference=(id:string)=>'EJS-'+id.slice(0,10).toUpperCase();
const valid=(id:unknown): id is string=>typeof id==='string'&&/^[a-f0-9]{40}$/.test(id);
const limits=new Map<string,{until:number,n:number}>();
function tooMany(req:Request){
 const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local',now=Date.now();
 if(limits.size>5000)for(const [k,v] of limits)if(v.until<now)limits.delete(k);
 const row=limits.get(ip);
 if(!row||row.until<now){limits.set(ip,{until:now+60000,n:1});return false}
 return ++row.n>90;
}
function db(){
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)throw new Error('Configuration');
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||'https://joaoirpegnkexmktylop.supabase.co',key,{auth:{autoRefreshToken:false,persistSession:false}});
}
async function privateStore(client:ReturnType<typeof db>){
 const storage=client.storage;
 let {data}=await storage.getBucket(bucket);
 if(!data){
  await storage.createBucket(bucket,{public:false,fileSizeLimit:4400000,allowedMimeTypes:['image/png']});
  data=(await storage.getBucket(bucket)).data;
 }
 if(!data||data.public!==false)throw new Error('Storage configuration');
 return storage.from(bucket);
}
async function serve(req:Request){
 const url=new URL(req.url),action=url.searchParams.get('action'),post=req.method==='POST';
 try{
  if(post&&(req.headers.get('x-studio')!=='1'||req.headers.get('content-type')?.split(';')[0]!=='application/json'||!['same-origin',null].includes(req.headers.get('sec-fetch-site'))))return error(403,'Use Cup Studio to submit your design.');
  if(post&&Number(req.headers.get('content-length'))>(action==='submit'?4250000:64000))return error(413,'Request too large.');
  if(post&&action==='submit'){
   if(tooMany(req))return error(429,'Wait a minute and try again.');
   const data=await req.json().catch(()=>null);
   validate(data);
   const name=data.name.trim();
   const id=createHash('sha256').update(JSON.stringify([data.key,name,...data.photos,data.lettering])).digest('hex').slice(0,40);
   const {art,thumbnail}=await render(data);
   const client=db();
   const store=await privateStore(client);
   const put=await store.upload(id+'.png',new Uint8Array(art),{contentType:'image/png',upsert:true,cacheControl:'0'});
   if(put.error)throw put.error;
   // Commit the queue record only once the full-resolution artwork is in private storage.
   const record=await client.from(table).upsert({id,name,thumbnail},{onConflict:'id',ignoreDuplicates:true});
   if(record.error)throw record.error;
   return json({reference:reference(id)},201);
  }

  const token=req.headers.get('x-dashboard-session')||'';
  if(!token||!(await isDashboardAdmin(token)))return error(403,'Sign in to Fulfilment as an administrator.');
  const client=db();
  if(!post&&action==='list'){
   const pageSize=500,rows=[];
   for(let start=0;;start+=pageSize){
    const {data,error:err}=await client.from(table).select('id,name,created_at,printed_at').order('created_at',{ascending:false}).order('id').range(start,start+pageSize-1);
    if(err)throw err;
    for(const row of data)rows.push({id:row.id,reference:reference(row.id),at:Date.parse(row.created_at),name:row.name,printed:!!row.printed_at});
    if(data.length<pageSize)break;
   }
   return json({rows});
  }
  if(!post&&action==='image'){
   const id=url.searchParams.get('id');
   if(!valid(id))return error(400,'Invalid reference.');
   const [result,record]=await Promise.all([
    client.storage.from(bucket).download(id+'.png'),
    client.from(table).select('lettering_override').in('id',[id])
   ]);
   if(record.error)throw record.error;
   if(result.error||!result.data||!record.data?.length)return error(404,'Design unavailable. Refresh your queue.');
   const png=await printArtwork(Buffer.from(await result.data.arrayBuffer()),1,record.data[0].lettering_override);
   return new Response(new Uint8Array(png),{headers:{...headers,'Content-Type':'image/png','Content-Disposition':'inline; filename="'+reference(id)+'-20x9cm.png"'}});
  }
  if(post){
   const data=await req.json().catch(()=>null),ids=data?.ids;
   if(!Array.isArray(ids)||ids.length<1||ids.length>12||!ids.every(valid))return error(400,'Select valid designs.');
   if(action==='details'){
    const result=await client.from(table).select('id,thumbnail,lettering_override').in('id',ids);
    if(result.error)throw result.error;
    const details=await Promise.all(result.data.map(async row=>({
     id:row.id,
     thumbnail:(await printArtwork(Buffer.from(row.thumbnail,'base64'),5,row.lettering_override)).toString('base64')
    })));
    return json({details});
   }
   if(action==='status'&&typeof data.printed==='boolean'){
    const result=await client.from(table).update({printed_at:data.printed?new Date().toISOString():null}).in('id',ids);
    if(result.error)throw result.error;
    return json({ok:true});
   }
   if(action==='delete'&&ids.length===1&&data.confirm===reference(ids[0])){
    const removed=await client.storage.from(bucket).remove([ids[0]+'.png']);
    if(removed.error)throw removed.error;
    const result=await client.from(table).delete().eq('id',ids[0]);
    if(result.error)throw result.error;
    return json({ok:true});
   }
  }
  return error(404,'Unknown action.');
 }catch(err){
  if(err instanceof Invalid)return error(422,err.message);
  console.error('Cup print service',action==='submit'?'submit':'admin',err instanceof Error?err.name:'storage or database');
  return error(503,'The print service is unavailable. Please try again.');
 }
}
export async function GET(req:Request){return serve(req)}
export async function POST(req:Request){return serve(req)}
