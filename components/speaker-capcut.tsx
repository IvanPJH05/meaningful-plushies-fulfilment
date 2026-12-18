"use client";
import { useEffect, useRef, useState } from "react";
import { buildAudioZip } from "@/lib/batch-zip-client";
import type { SpeakerBatch, SpeakerOrder } from "@/lib/speaker-batches";
import { checkTransfer, hz, individualMatches, makeTransfer, maxFrames, maxTimeline, mono, wav, type Entry, type Transfer } from "@/lib/speaker-transfer";
import styles from "./speaker.module.css";

type Props={token:string;batch:SpeakerBatch;orders:SpeakerOrder[];close:()=>void};
type Report={label:string;message:string;ok:boolean};
type Job={id:string;sha256?:string;file:string;load:()=>Promise<Float32Array>};

export function SpeakerCapCut({token,batch,orders,close}:Props){
  const [busy,setBusy]=useState(false);
  const [report,setReport]=useState<Report[]>([]);
  const [message,setMessage]=useState("");
  const picker=useRef<HTMLInputElement>(null);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  const label=String(batch.batch_number).padStart(4,"0");
  const endpoint=(id:string)=>"/api/production-tracking/audio?"+new URLSearchParams({id:batch.id,orderId:id});
  const headers={Authorization:"Bearer "+token};

  async function run(work:(signal:AbortSignal)=>Promise<void>){
    if(controller.current)return;
    controller.current=new AbortController();
    setBusy(true);setMessage("");setReport([]);
    try{await work(controller.current.signal);}
    catch(e){setMessage(e instanceof Error?e.message:"Could not finish. Review the selected files.");}
    finally{controller.current=null;setBusy(false);}
  }

  async function original(id:string,signal:AbortSignal) {
    const res=await fetch(endpoint(id),{headers,cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(120000)])});
    const sha256=res.headers.get("X-Original-SHA256");
    if(!res.ok||!sha256)throw Error("Original unavailable. Check this order.");
    return {res,sha256};
  }

  async function download(signal:AbortSignal){
    const rows:Omit<Entry,"start">[]=[];
    const clips:Float32Array[]=[];
    let size=hz*2;
    for(const [i,order] of orders.entries()){
      if(order.packed)continue;
      signal.throwIfAborted();
      setMessage("Preparing "+order.label+" · "+(i+1)+" / "+orders.length);
      try{
        if(!order.file)throw Error("Missing order filename.");
        const {res,sha256}=await original(order.id,signal);
        const samples=await mono(await res.arrayBuffer());
        if(samples.length>maxFrames)throw Error("Over 45 seconds. Keep original for review.");
        if(!samples.some(s=>Math.abs(s)>.003))throw Error("No clear sound. Check the original.");
        size+=samples.length+(clips.length?5*hz:0);
        if(size>maxTimeline)throw Error("Over the 30-minute timeline limit. Process separately.");
        clips.push(samples);
        rows.push({id:order.id,label:order.label,file:String(i+1).padStart(3,"0")+"-"+order.file,sha256,length:samples.length});
      }catch(e){
        setReport(prev=>[...prev,{label:order.label,message:(e as Error).message,ok:false}]);
      }
    }
    if(!rows.length)throw Error("No eligible recordings. Check the orders below.");
    const map=makeTransfer(batch.id,rows);
    const timeline=new Float32Array(map.frames);
    map.entries.forEach((row,i)=>timeline.set(clips[i],row.start));
    const zip=await buildAudioZip([
      {name:"Batch-"+label+"-original.wav",bytes:wav(timeline)},
      {name:"Batch-"+label+"-orders.json",bytes:new TextEncoder().encode(JSON.stringify(map,null,2))},
    ],signal);
    signal.throwIfAborted();
    const a=document.createElement("a");
    a.href=URL.createObjectURL(zip);a.download="CapCut-"+label+".zip";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    setMessage("ZIP prepared for "+rows.length+" of "+orders.filter(o=>!o.packed).length+" unpacked orders. Keep the order map with the WAV.");
  }

  async function readJobs(files:File[]):Promise<Job[]>{
    const maps=files.filter(f=>/\.json$/i.test(f.name));
    const waves=files.filter(f=>/\.wav$/i.test(f.name));
    if(!waves.length||waves.length+maps.length!==files.length)throw Error("Choose WAV files and, for a combined export, the matching JSON map.");
    if(maps.length){
      if(maps.length!==1||waves.length!==1||maps[0].size>1_000_000||waves[0].size>400_000_000)
        throw Error("Choose one exported WAV and one order map for this batch.");
      const map:Transfer=JSON.parse(await maps[0].text());
      checkTransfer(map,batch.id,map.frames);
      if(waves[0].name==="Batch-"+label+"-original.wav")throw Error("Choose the enhanced export from CapCut.");
      const joined=await mono(await waves[0].arrayBuffer());
      checkTransfer(map,batch.id,joined.length);
      return map.entries.map(row=>({...row,load:async()=>joined.subarray(row.start,row.start+row.length)}));
    }
    const ids=individualMatches(waves.map(f=>f.name),orders.map(o=>({id:o.id,file:o.file??""})));
    return waves.map((f,i)=>({id:ids[i],file:f.name,load:async()=>{
      if(f.size>20_000_000)throw Error("File too large. Check the export.");
      return mono(await f.arrayBuffer());
    }}));
  }

  async function upload(files:File[],signal:AbortSignal) {
    setMessage("Checking order numbers and timing…");
    const jobs=await readJobs(files);
    let saved=0;
    for(const [i,row] of jobs.entries()){
      signal.throwIfAborted();
      const order=orders.find(o=>o.id===row.id);
      const title=order?.label??row.file;
      setMessage("Checking "+title+" · "+(i+1)+" / "+jobs.length);
      try{
        if(!order||order.packed)throw Error("Packed or no longer in this batch.");
        if(row.sha256 && row.file.replace(/^\d+-/,"")!==order.file)throw Error("Order details changed. Download a new ZIP.");
        const samples=await row.load();
        if(samples.length>maxFrames)throw Error("Over 45 seconds. Keep original for review.");
        const digest=row.sha256??(await original(order.id,signal)).sha256;
        const res=await fetch(endpoint(order.id),{
          method:"POST",headers:{...headers,"Content-Type":"audio/wav","X-Original-SHA256":digest},
          body:wav(samples),signal:AbortSignal.any([signal,AbortSignal.timeout(120000)])
        });
        const result=await res.json();
        if(!res.ok||result.orderId!==order.id||!result.verified)throw Error(result.error||"Could not verify the saved copy.");
        saved++;
        setReport(prev=>[...prev,{label:title,message:"Enhanced copy verified",ok:true}]);
      }catch(e){setReport(prev=>[...prev,{label:title,message:(e as Error).message,ok:false}]);}
    }
    setMessage(saved+" of "+jobs.length+" verified. "+(jobs.length-saved)+" to review. Original recordings unchanged.");
  }

  return <section className={styles.transfer}>
    <div className={styles.toolbar}><h2>CapCut · Batch #{label}</h2>
      <button disabled={busy} onClick={close}>Back to recording</button></div>
    <p>Only the speaker countdown uses enhanced audio. All checks play the original.</p>
    <div><strong>1. Download the voices</strong>
      <p>Unzip the file. It contains one WAV for all unpacked orders and an order map with each start time.</p>
      <button disabled={busy} onClick={()=>void run(download)}>Download CapCut ZIP</button></div>
    <div><strong>2. Enhance in CapCut</strong>
      <p>Place the WAV at the start. Turn on <strong>Enhance voice at 75</strong> and <strong>Remove background noise</strong> (Reduce noise). Keep every gap and export audio only as a new WAV.</p></div>
    <div><strong>3. Import enhanced voices</strong>
      <p>Select the exported WAV and the original JSON order map together. Separate WAVs with the original order filenames also work.</p>
      <input hidden multiple ref={picker} type="file" accept=".wav,.json" onChange={event=>{
        const files=Array.from(event.currentTarget.files??[]);event.currentTarget.value="";
        if(files.length)void run(signal=>upload(files,signal));
      }}/>
      <button className={styles.primary} disabled={busy} onClick={()=>picker.current?.click()}>Choose files and import</button></div>
    {message&&<strong role="status">{message}</strong>}
    {report.map((r,i)=><p key={i} className={r.ok?undefined:styles.warning}><b>{r.label}</b> · {r.message}</p>)}
  </section>;
}
