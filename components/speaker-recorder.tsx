"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {nextSpeaker,recordingKey,type SpeakerBatch,type SpeakerOrder} from "@/lib/speaker-batches";
import {analyseRecording,enhanceRecording,rate,voiceAt,releaseTime,speakerCue,timedRecording,type Preset,type Recording} from "@/lib/speaker-audio";
import { SpeakerPicture } from "./speaker-picture";
import { SpeakerWaveform } from "./speaker-waveform";
import { SpeakerCapCut } from "./speaker-capcut";
import { mono } from "@/lib/speaker-transfer";
import { normalize, playbackSamples } from "@/lib/speaker-audio";
import { useLanguage } from "./dashboard-language";
import styles from "./speaker.module.css";

type Props={token:string;batch:SpeakerBatch;orders:SpeakerOrder[];archive:boolean;canImport:boolean};
type Settings={preset:Preset;full:boolean};
const defaultSettings:Settings={preset:"Auto",full:false};
const audioError="Could not prepare the voice. Check the recording on this order.";
function saved(key:string):Set<string>{
  try{return new Set(JSON.parse(localStorage.getItem(key)??"[]"));}catch{return new Set();}
}

async function prepare(token:string,batch:string,id:string,signal:AbortSignal,archive:boolean){
  const params=new URLSearchParams({id:batch,orderId:id});
  const load=(speaker:boolean)=>fetch("/api/production-tracking/audio?"+params+(speaker?"&speaker=1":""),{
    headers:{Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(120000)])
  });
  const response=await load(!archive);
  if(!response.ok){
    const result=await response.json().catch(()=>({}));
    throw Error(result.code==="VOICE_NOT_UPLOADED"?"Voice not uploaded":audioError);
  }
  const capcut=response.headers.get("X-Speaker-Copy")==="capcut";
  const original=capcut?await load(false):response;
  if(!original.ok||original.headers.get("X-Original-SHA256")!==response.headers.get("X-Original-SHA256"))
    throw Error("Original changed. Reload the order.");
  const recording=await analyseRecording(await original.arrayBuffer(),signal);
  const enhanced=capcut?await mono(await response.arrayBuffer(),rate):undefined;
  return {...recording,enhanced};
}

export function SpeakerRecorder({token,batch,orders,archive,canImport}:Props){
  const {t}=useLanguage();
  const key="mp-recorded-v2/"+batch.id;
  const [done,setDone]=useState(()=>archive?new Set<string>():saved(key));
  const [selected,select]=useState("");
  const [showList,list]=useState(archive);
  const [issue,setIssue]=useState("");
  const [level,setLevel]=useState(-17);
  const [auto,setAuto]=useState(false);
  const [transfer,setTransfer]=useState(false);
  const context=useRef<AudioContext|null>(null);
  const current=orders.find(o=>o.id===selected && (archive||!o.packed)) ?? (archive?orders[0]:nextSpeaker(orders,done));
  const count=orders.filter(o=>o.packed || done.has(recordingKey(o))).length;
  const index=current?orders.indexOf(current):-1;
  const next=current && nextSpeaker(orders,new Set([...done,recordingKey(current)]),index);
  const player=useCallback(()=>{
    context.current ??= new AudioContext({latencyHint:"interactive"});
    return context.current;
  },[]);
  useEffect(()=>()=>{void context.current?.close();context.current=null;},[]);
  function confirm(){
    if(!current||archive)return;
    const progress=new Set([...done,recordingKey(current)]);
    setDone(progress);
    try{localStorage.setItem(key,JSON.stringify([...progress]));}
    catch{setIssue("Keep this page open. Progress could not be saved on this device.");}
    setAuto(Boolean(next));select(next?.id??"");
  }
  function choose(order:SpeakerOrder){
    setAuto(false);select(order.id);list(false);
  }
  if(transfer&&canImport&&!archive)return <SpeakerCapCut batch={batch} orders={orders} token={token} close={()=>setTransfer(false)}/>;
  return <>
    <div className={styles.toolbar}>
      <span>{archive?t("Packed orders"):t("Recorded or packed")} · {count} / {orders.length}</span>
      {canImport&&!archive&&<button onClick={()=>{setAuto(false);setTransfer(true);}}>CapCut · Download &amp; import</button>}
      <button aria-expanded={showList} onClick={()=>{setAuto(false);list(!showList);}}>{t(showList?"Close list":"Choose order")}</button>
    </div>
    {issue && <p role="alert">{t(issue)}</p>}
    {showList ? <div className={styles.list}>
      {orders.map((o,i)=><button key={o.id} disabled={o.packed&&!archive} onClick={()=>choose(o)}>
        <small>{String(i+1).padStart(3,"0")}</small>
        <strong>{o.label} · {o.character}</strong>
        <span>{t(archive?"Replay":o.packed?"Packed":done.has(recordingKey(o))?"Recorded":"Start")} {!o.packed||archive?"→":"✓"}</span>
      </button>)}
    </div> : current ? <Station key={recordingKey(current)} order={current} token={token} batch={batch.id} auto={auto && selected===current.id}
      archive={archive} player={player} target={level} setTarget={setLevel} confirm={confirm} nextLabel={next?.label}
      skip={next?()=>choose(next):undefined} onStarted={()=>setAuto(false)} />
    : <section className={styles.blank}><h2>{t("All speakers checked")}</h2>
      <p>{t("This batch stays here until all orders are packed.")}</p>
      <button onClick={()=>list(true)}>{t("Review orders")}</button></section>}
    {!archive && <small>{t("Recording progress is saved on this device. Packing status updates automatically.")}</small>}
  </>;
}

function Station({order,token,batch,auto,archive,player,target,setTarget,confirm,nextLabel,skip,onStarted}:{
  order:SpeakerOrder;token:string;batch:string;auto:boolean;archive:boolean;player:()=>AudioContext;target:number;setTarget:(v:number)=>void;
  confirm:()=>void;nextLabel?:string;skip?():void;onStarted:()=>void;
}){
  const {t}=useLanguage();
  const [settings,configure]=useState(defaultSettings);
  const [recording,setRecording]=useState<Recording & {enhanced?:Float32Array}>();
  const [audio,setAudio]=useState<Float32Array>();
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  const [phase,setPhase]=useState("ready");
  const [progress,update]=useState(0);
  const source=useRef<AudioBufferSourceNode|null>(null);
  const frame=useRef(0);
  const job=useRef(0);
  const active=phase!=="ready" && phase!=="check";
  const countdown=["3","2","1"].includes(phase);
  const stop=useCallback(()=>{
    job.current++;
    cancelAnimationFrame(frame.current);
    if(source.current){source.current.onended=null;source.current.stop();source.current.disconnect();source.current=null;}
    setPhase("ready");update(0);
  },[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)stop();};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")stop();};
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("keydown",escape);
    return ()=>{stop();document.removeEventListener("visibilitychange",hide);window.removeEventListener("keydown",escape);};
  },[stop]);
  useEffect(()=>{
    const ctrl=new AbortController();
    setError("");setRecording(undefined);setAudio(undefined);
    prepare(token,batch,order.id,ctrl.signal,archive).then(r=>{if(!ctrl.signal.aborted)setRecording(r);})
      .catch(e=>{if(!ctrl.signal.aborted)setError(e.message==="Voice not uploaded"?e.message:audioError);});
    return ()=>ctrl.abort();
  },[token,batch,order.id,retry,archive]);
  useEffect(()=>{
    if(!recording)return;
    let cancelled=false;
    setAudio(undefined);setError("");
    // Keep the customer's timing, including every pause. Do not denoise CapCut twice.
    const process=async()=>archive?recording.original:recording.enhanced?
      normalize(recording.enhanced,target):enhanceRecording(recording,settings.preset,target);
    process().then(samples=>{
      if(cancelled)return;
      setAudio(archive?samples:timedRecording(samples,settings.full?0:recording.start,settings.full?samples.length/rate:recording.end));
    }).catch(()=>{if(!cancelled)setError(audioError);});
    return ()=>{cancelled=true;};
  },[recording,settings,target,archive]);

  const start=useCallback(async(preview=false)=>{
    if(!audio||!recording||source.current||document.hidden)return;
    const serial=++job.current;
    try{
      const ctx=player();
      await ctx.resume();
      if(serial!==job.current||document.hidden)return;
      // Checks and archive replays always use the complete unprocessed original.
      const samples=playbackSamples(archive?"archive":preview?"check":"record",recording.original,audio);
      const buffer=ctx.createBuffer(1,samples.length,rate);
      buffer.getChannelData(0).set(samples);
      const node=ctx.createBufferSource();
      node.buffer=buffer;node.connect(ctx.destination);source.current=node;
      const started=ctx.currentTime;
      node.onended=()=>{
        if(serial!==job.current)return;
        cancelAnimationFrame(frame.current);node.disconnect();source.current=null;
        setPhase(preview&&phase!=="check"?"ready":"check");update(0);
      };
      node.start(started);
      function draw(){
        if(serial!==job.current)return;
        const elapsed=ctx.currentTime-started;
        const length=preview?buffer.duration:buffer.duration-voiceAt-releaseTime;
        const cue=speakerCue(elapsed,length);
        setPhase(preview?"preview":cue==="check"?"release":cue);
        update(Math.min(1,Math.max(0,elapsed/buffer.duration)));
        frame.current=requestAnimationFrame(draw);
      }
      draw();
    }catch{stop();setError("Playback failed. Check your computer sound and try again.");}
  },[audio,recording,player,stop,archive,phase]);
  useEffect(()=>{
    if(auto && (audio || error)){
      onStarted();
      if(audio && !error && !document.hidden)void start();
    }
  },[auto,audio,error,onStarted,start,recording]);

  const title=error?"Check this order":countdown?phase:phase==="hold"?"HOLD":phase==="release"?"RELEASE":
    phase==="check"?"Play it back":phase==="preview"?"Playing original":archive?"Review recording":"Get the speaker ready";
  const help=countdown?"Wait for HOLD.":phase==="hold"?"Keep holding the speaker button, even during pauses.":
    phase==="release"?"Let go of the speaker button now.":phase==="check"?"Press play on the plushie speaker. Did you hear the whole message?":
    phase==="preview"?"Listen on this computer.":archive?"Play the voice on this computer.":"Place the plushie speaker next to the computer speaker. Press its record button when you see HOLD.";
  return <>
    <section className={styles.station} data-phase={countdown?"count":phase}>
      <div className={styles.order}>{order.label} <span>{order.character}</span></div>
      {recording&&!archive&&<small>{recording.enhanced?"Speaker · CapCut enhanced":"Speaker · No CapCut copy"} · Checks play the original</small>}
      <div className={styles.guide}>
        {!active&&<SpeakerPicture mode={error?"error":phase==="check"?"check":"ready"}/>}
        <div>
          <h2 aria-live="assertive">{t(title)}</h2>
          <p>{t(error||help)}</p>
          {recording?.uncertain&&!active&&!error&&<p className={styles.warning}>{t("Speech is unclear. Listen to the full clip before confirming.")}</p>}
        </div>
      </div>
      {audio&&recording&&!error&&<SpeakerWaveform
        samples={archive||phase==="preview"?recording.original:audio}
        original={archive||phase==="preview"}
        progress={phase==="check"?1:progress}
      />}
      <div className={styles.actions}>
        {error ? <><button onClick={()=>setRetry(r=>r+1)}>{t("Try again")}</button>
          {skip&&<button onClick={skip}>{t("Leave for review")} → {nextLabel}</button>}</>
        : active ? <button onClick={stop}>■ {t("Stop")}</button>
        : phase==="check" ? <>
          <button className={styles.primary} onClick={confirm}>{t(nextLabel?"Sounds good · Start":"Sounds good · Finish")} {nextLabel}</button>
          <button onClick={()=>void start()}>{t("Record again")}</button>
        </> : <button className={styles.primary} disabled={!audio} onClick={()=>void start(archive)}>
          {audio?"▶ "+t(archive?"Play original":"Start countdown"):t("Preparing voice…")}
        </button>}
        {!archive && !active && audio && !error && <button onClick={()=>void start(true)}>▶ {t("Check original")}</button>}
      </div>
    </section>
    {!archive && !active && recording && <details className={styles.options}>
      <summary>{t("Sound settings")}</summary>
      <div className={styles.tools}>
        {!recording.enhanced&&<label>{t("Voice")}<select value={settings.preset} onChange={e=>{stop();configure({...settings,preset:e.target.value as Preset});}}>
          {(["Auto","Volume only","Gentle","Voice focus","Max"] as const).map(p=><option key={p} value={p}>{t(p)} {p==="Auto"?"· "+t(recording.pick):""}</option>)}
        </select></label>}
        <label>{t("Volume")}<select value={target} onChange={e=>{stop();setTarget(Number(e.target.value));}}>
          {[-19,-17,-15].map(n=><option key={n} value={n}>{n} LUFS</option>)}</select></label>
        <label><input type="checkbox" checked={settings.full} onChange={e=>{stop();configure({...settings,full:e.target.checked});}}/> {t("Keep full recording")}</label>
      </div>
    </details>}
  </>;
}
