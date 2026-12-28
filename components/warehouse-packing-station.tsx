"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { packingQueue, uploadPackingVideo, type QueuedPackingVideo } from "@/lib/packing-upload-queue";
import { matchesProductionBarcode } from "@/lib/production-tracking";
import { warehouseMaxDurationMs, trackingCode } from "@/lib/warehouse-packing";
import { createPackingScanQueue, isPackingCardScan, capturePackingKey } from "@/lib/packing-scan-queue";
import { sewingAudioManifest,preloadSewingAudio } from "@/lib/packing-audio-preload";
import { charmInstructions,writePackingCharm,type CharmStep } from "@/lib/charm-packing";
import styles from "./warehouse-packing-station.module.css";

type Item={order_id:string;plushCharm:boolean;batchId?:string;order:{id:string;orderNumber:string;updatedAt:string;character:string;plushName:string;trackingNumber:string;voiceLength:number}};
type Session={charmStep?:CharmStep;writer?:AbortController;id:string;barcode:string;startedAt:number;epoch:number;recorder:MediaRecorder|null;shipping:string;verifiedAt:number;chunks:Blob[];item:Item|null;card:string;paired:boolean;pairing:boolean;finishing:boolean;cancelled:boolean;timer:ReturnType<typeof setTimeout>};
export function WarehousePackingStation({token,onSaved}:{token:string;onSaved:()=>void}){
 const [devices,setDevices]=useState<MediaDeviceInfo[]>([]),[device,setDevice]=useState("");
 const [microphones,setMicrophones]=useState<MediaDeviceInfo[]>([]),[microphone,setMicrophone]=useState("");
 const [recordVideo,setRecordVideo]=useState(false);
 const [cameraReady,setCameraReady]=useState(false),[connecting,setConnecting]=useState(false);
 const [view,setView]=useState<Session|null>(null),[seconds,setSeconds]=useState(0),[message,setMessage]=useState("Scan the individual packing slip to begin."),[error,setError]=useState("");
 const [readyAudio,setReadyAudio]=useState(0),[waiting,setWaiting]=useState(0),[loadingAudio,setLoadingAudio]=useState(false);
 const [audioTotal,setAudioTotal]=useState(0),[audioFailed,setAudioFailed]=useState(0),[preparingAudio,setPreparingAudio]=useState(false);
 const video=useRef<HTMLVideoElement>(null),input=useRef<HTMLInputElement>(null),audio=useRef<HTMLAudioElement>(null),stream=useRef<MediaStream|null>(null);
 const session=useRef<Session|null>(null),mounted=useRef(true),manifest=useRef<Item[]>([]);
 const audioCache=useRef(new Map<string,{version:string;url:string}>()),audioJobs=useRef(new Map<string,Promise<string>>()),jobs=useRef(new Map<string,QueuedPackingVideo>()),uploading=useRef(false);
 const sound=useRef<AudioContext|null>(null),played=useRef("");
 const speech=useRef({generation:0,player:null as HTMLAudioElement|null,source:"",resume:false});
 const callbacks=useRef<{pair:(s:Session)=>Promise<void>;finish:(s:Session)=>Promise<void>;retry:()=>Promise<void>}>({pair:async()=>{},finish:async()=>{},retry:async()=>{}});
 const scans=useRef(createPackingScanQueue()),draining=useRef(false),scanCallbacks=useRef({receive:(()=>{}) as (value:string)=>void,drain:()=>{}});
 function focusScanner(){requestAnimationFrame(()=>{if(mounted.current)input.current?.focus({preventScroll:true});});}
 const warmingAudio=useRef(false);
 const changed=useRef(onSaved);changed.current=onSaved;
 const publish=(s:Session)=>{if(mounted.current&&session.current===s)setView({...s});};
 const request=async(path:string,body?:object)=>{const response=await fetch(path,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store"});const data=await response.json();if(!response.ok)throw Error(data.error||"The packing service is unavailable.");return data;};

 function cue(correct:boolean){
  try{sound.current??=new AudioContext();const context=sound.current;void context.resume();const oscillator=context.createOscillator(),gain=context.createGain();oscillator.connect(gain);gain.connect(context.destination);oscillator.type=correct?"sine":"square";oscillator.frequency.setValueAtTime(correct?880:180,context.currentTime);oscillator.frequency.setValueAtTime(correct?1320:120,context.currentTime+.1);gain.gain.setValueAtTime(.1,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.22);oscillator.start();oscillator.stop(context.currentTime+.23);}catch{}
 }
 function problem(text:string){
  if(!mounted.current)return;setError(text);cue(false);const player=audio.current,wasPlaying=player&&!player.paused;
  if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")return;
  const source=player?.src||"",state=speech.current,generation=++state.generation;
  state.resume=Boolean(wasPlaying)||(state.resume&&state.player===player&&state.source===source);state.player=player;state.source=source;
  if(wasPlaying)player.pause();window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="en-MY";
  const resume=()=>{if(state.generation===generation&&state.resume&&player===audio.current&&player?.src===source){state.resume=false;void player.play().catch(()=>{});}};utterance.onend=resume;utterance.onerror=resume;window.speechSynthesis.speak(utterance);
 }
 async function loadAudio(item:Item){
  const key=item.order_id+":"+item.order.updatedAt,cached=audioCache.current.get(item.order_id);
  if(cached?.version===item.order.updatedAt)return cached.url;
  if(audioJobs.current.has(key))return audioJobs.current.get(key)!;
  const promise=(async()=>{
   const headers={Authorization:"Bearer "+token};let response:Response;
   if(item.batchId){response=await fetch(`/api/production-tracking/audio?id=${encodeURIComponent(item.batchId)}&orderId=${encodeURIComponent(item.order_id)}`,{headers});if(!response.ok)response=await fetch(`/api/mobile/orders/${encodeURIComponent(item.order_id)}/assets?kind=voice`,{headers});}
   else response=await fetch(`/api/mobile/orders/${encodeURIComponent(item.order_id)}/assets?kind=voice`,{headers});
   if(!response.ok)throw Error("No playable order audio is available. Check the saved voice message.");
   const blob=await response.blob();if(!blob.size||blob.size>12*1024*1024)throw Error("The order audio could not be preloaded. Check its saved file.");
   if(!mounted.current)return "";
   const url=URL.createObjectURL(blob);if(cached)URL.revokeObjectURL(cached.url);audioCache.current.set(item.order_id,{version:item.order.updatedAt,url});
   setReadyAudio(manifest.current.filter(row=>audioCache.current.get(row.order_id)?.version===row.order.updatedAt).length);return url;
  })().finally(()=>audioJobs.current.delete(key));audioJobs.current.set(key,promise);return promise;
 }
 function playUrl(url:string,s:Session){if(!url||session.current!==s||!audio.current)return;audio.current.src=url;played.current=s.item?.order_id||"";void audio.current.play().catch(()=>setMessage("Press Play once to allow the customer audio."));}
 async function playOrder(item:Item,s:Session){
  const cached=audioCache.current.get(item.order_id);if(cached?.version===item.order.updatedAt){if(played.current!==item.order_id)playUrl(cached.url,s);return;}
  if(played.current===item.order_id)audio.current?.pause();setLoadingAudio(true);
  try{const url=await loadAudio(item);playUrl(url,s);}catch(e){if(session.current===s)setError((e as Error).message);}finally{if(mounted.current)setLoadingAudio(false);}
 }
 async function retry(){
  if(uploading.current)return;uploading.current=true;
  try{for(const[id,job]of jobs.current){try{if(!await uploadPackingVideo(job,token))continue;jobs.current.delete(id);await packingQueue("delete",undefined,id).catch(()=>{});if(mounted.current){setWaiting(jobs.current.size);setMessage(`Video saved. #${job.meta.orderNumber} is Packed and ready for pickup.`);}changed.current();}catch(e){if(mounted.current)setError((e as Error).message+" The video is kept on this device and will retry.");}}}finally{uploading.current=false;}
 }
 callbacks.current.retry=retry;

 async function prepareQueueAudio(){
  if(warmingAudio.current)return;warmingAudio.current=true;setPreparingAudio(true);setAudioFailed(0);
  try{
   const items=await sewingAudioManifest<Item>(cursor=>request("/api/production-tracking/warehouse"+(cursor?"?after="+encodeURIComponent(cursor):"")),()=>mounted.current);
   if(!mounted.current)return;manifest.current=items;setAudioTotal(items.length);
   const ids=new Set(items.map(item=>item.order_id));
   for(const[id,entry]of audioCache.current){if(!ids.has(id)&&id!==session.current?.item?.order_id&&audio.current?.src!==entry.url){URL.revokeObjectURL(entry.url);audioCache.current.delete(id);}}
   setReadyAudio(items.filter(row=>audioCache.current.get(row.order_id)?.version===row.order.updatedAt).length);
   await preloadSewingAudio(items,loadAudio,()=>mounted.current,setAudioFailed);
  }catch(e){if(mounted.current)setError((e as Error).message);}finally{warmingAudio.current=false;if(mounted.current)setPreparingAudio(false);}
 }

 useEffect(()=>{
  mounted.current=true;const cache=audioCache.current,queue=scans.current;
  void prepareQueueAudio();
  void packingQueue("get").then(rows=>{for(const job of rows)jobs.current.set(job.meta.id,job);if(mounted.current){setWaiting(jobs.current.size);void callbacks.current.retry();}}).catch(()=>{});
  const retryTimer=setInterval(()=>void callbacks.current.retry(),15000),clock=setInterval(()=>{const s=session.current;if(s)setSeconds(Math.floor((performance.now()-s.startedAt)/1000));},500);
  const unload=(event:BeforeUnloadEvent)=>{if(session.current||jobs.current.size){event.preventDefault();event.returnValue="";}};const online=()=>void callbacks.current.retry();window.addEventListener("beforeunload",unload);window.addEventListener("online",online);
  focusScanner();
  const scannerKey=(event:KeyboardEvent)=>{const field=input.current,target=event.target as HTMLElement|null;if(!field||target?.closest('[role="dialog"],dialog')||(target!==field&&target?.closest('input,textarea,select,[contenteditable="true"]')))return;capturePackingKey(event,field,value=>scanCallbacks.current.receive(value));};
  const restore=()=>{if(document.visibilityState==='visible')focusScanner();};
  window.addEventListener('keydown',scannerKey,true);window.addEventListener('focus',restore);document.addEventListener('visibilitychange',restore);
  return()=>{window.removeEventListener('keydown',scannerKey,true);window.removeEventListener('focus',restore);document.removeEventListener('visibilitychange',restore);queue.clear();mounted.current=false;clearInterval(clock);clearInterval(retryTimer);window.removeEventListener("beforeunload",unload);window.removeEventListener("online",online);const s=session.current;if(s){s.cancelled=true;s.writer?.abort();clearTimeout(s.timer);if(s.recorder&&s.recorder.state!=="inactive")s.recorder.stop();}stream.current?.getTracks().forEach(t=>t.stop());for(const entry of cache.values())URL.revokeObjectURL(entry.url);cache.clear();};
 },[token]); // eslint-disable-line react-hooks/exhaustive-deps

 async function startCamera(id=device,micId=microphone){
  if(session.current||connecting)return;setConnecting(true);setError("");
  try{stream.current?.getTracks().forEach(t=>t.stop());setCameraReady(false);const next=await navigator.mediaDevices.getUserMedia({audio:{...(micId?{deviceId:{exact:micId}}:{}),echoCancellation:false,noiseSuppression:false,autoGainControl:true},video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24,max:30},...(id?{deviceId:{exact:id}}:{})}});if(!mounted.current){next.getTracks().forEach(t=>t.stop());return;}stream.current=next;if(!next.getAudioTracks().some(track=>track.readyState==="live"))throw Error("No microphone is available. Connect a microphone and allow camera and microphone access.");video.current!.srcObject=next;await video.current!.play();const available=await navigator.mediaDevices.enumerateDevices();setDevices(available.filter(d=>d.kind==="videoinput"));setMicrophones(available.filter(d=>d.kind==="audioinput"));setDevice(next.getVideoTracks()[0].getSettings().deviceId||id);setMicrophone(next.getAudioTracks()[0].getSettings().deviceId||micId);setCameraReady(true);next.getTracks().forEach(track=>track.addEventListener("ended",()=>{setCameraReady(false);cancel("Camera or microphone disconnected. The order has not been completed.");}));setMessage("Camera and microphone ready. Scan the order, then its NFC card.");focusScanner();}
  catch(e){stream.current?.getTracks().forEach(t=>t.stop());setError((e as Error).message);setCameraReady(false);}finally{setConnecting(false);}
 }
 function cancel(reason="Packing cancelled. The order has not been marked Packed."){
  const s=session.current;if(s?.finishing)return;if(s){s.cancelled=true;s.writer?.abort();clearTimeout(s.timer);if(s.recorder&&s.recorder.state!=="inactive")s.recorder.stop();}session.current=null;scans.current.clear();setView(null);speech.current.generation++;speech.current.resume=false;window.speechSynthesis?.cancel();audio.current?.pause();setMessage(reason);focusScanner();
 }
 async function writeCharm(s:Session){
  if(!s.item?.plushCharm||s.cancelled||session.current!==s||s.paired||s.writer)return;
  const controller=new AbortController();
  s.writer=controller;
  const show=(step:CharmStep)=>{
   if(session.current!==s||s.cancelled)return;
   s.charmStep=step;publish(s);setMessage("");
  };
  // Ignore any sticker/label buffered during the lookup. Only fresh scans count.
  s.card="";s.shipping="";scans.current.clear();setError("");show("checking");
  try{
   const card=await writePackingCharm({orderId:s.item.order_id,orderBarcode:s.barcode},controller.signal,show,
    body=>request("/api/production-tracking/warehouse",body));
   if(s.cancelled||session.current!==s)return;
   s.card=card;s.paired=true;
   if(input.current)input.current.value="";
   setError("");show("ready");cue(true);focusScanner();
  }catch(e){
   if(s.cancelled||session.current!==s)return;
   show("retry");problem((e as Error).message);
  }finally{if(s.writer===controller)s.writer=undefined;}
 }
 async function pair(s:Session){
  if(!s.item||s.item.plushCharm||!s.card||s.pairing||s.paired||s.cancelled||session.current!==s)return;s.pairing=true;publish(s);
  try{await request("/api/production-tracking/warehouse",{action:"pair",orderId:s.item.order_id,orderBarcode:s.barcode,cardCode:s.card});if(session.current!==s||s.cancelled)return;s.paired=true;setError("");cue(true);setMessage("NFC card paired. Scan the shipping-label barcode.");void callbacks.current.finish(s);}
  catch(e){if(session.current===s){s.card="";s.shipping="";scans.current.clear();problem((e as Error).message+" Scan the correct NFC card again. Any following queued scans must be scanned again.");}}
  finally{s.pairing=false;publish(s);}
 }
 callbacks.current.pair=pair;
 async function finish(s:Session){
  if(session.current!==s||!s.item||!s.paired||!s.shipping||s.finishing||s.cancelled)return;
  const expected=trackingCode(s.item.order.trackingNumber);
  if(!expected||trackingCode(s.shipping)!==expected){
   s.shipping="";publish(s);setMessage("");
   problem(expected?"Wrong shipping label. Scan the label matching this order.":"Tracking missing. Check the saved waybill, save the tracking number, then restart from the order barcode.");
   queueMicrotask(()=>scanCallbacks.current.drain());return;
  }
  s.verifiedAt=Date.now();s.finishing=true;publish(s);setError("");
  if(!s.recorder){
   setMessage("Shipping label matched. Completing packing…");
   try{await request("/api/production-tracking/warehouse",{action:"finishWithoutVideo",recordVideo:false,orderId:s.item.order_id,orderBarcode:s.barcode,cardCode:s.card,trackingNumber:expected});if(session.current!==s||s.cancelled)return;clearTimeout(s.timer);session.current=null;setView(null);cue(true);setMessage("#"+s.item.order.orderNumber+" is Packed. Scan the next order.");changed.current();focusScanner();queueMicrotask(()=>scanCallbacks.current.drain());}
   catch(e){s.finishing=false;s.shipping="";scans.current.clear();publish(s);problem((e as Error).message+" Rescan the shipping label to retry. Following queued scans must be scanned again.");focusScanner();}
   return;
  }
  clearTimeout(s.timer);setMessage("NFC pairing and shipping label verified. Saving the packing video…");
  const recorder=s.recorder;
  // Retain a valid playable clip even with an immediate order/card scan.
  const remaining=1000-(performance.now()-s.startedAt);if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));
  const durationMs=Math.round(performance.now()-s.startedAt);
  try{
   const blob=await new Promise<Blob>((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error("The webcam did not finish the recording. Scan this parcel again.")),8000);recorder.onstop=()=>{clearTimeout(timeout);resolve(new Blob(s.chunks,{type:recorder.mimeType}));};recorder.onerror=()=>{clearTimeout(timeout);reject(Error("The packing recording was interrupted."));};recorder.stop();});
   if(s.cancelled||!blob.size)throw Error("No complete video was captured. Scan this order again.");
   const job:QueuedPackingVideo={meta:{id:s.id,orderId:s.item.order_id,orderNumber:s.item.order.orderNumber,orderBarcode:s.barcode,cardCode:s.card,scannedAt:new Date(s.epoch).toISOString(),sourceStartedAt:new Date(s.epoch).toISOString(),size:blob.size,contentType:blob.type.split(";")[0],captureMode:"warehouse",durationMs,trackingNumber:expected,trackingVerifiedAt:new Date(s.verifiedAt).toISOString(),packAfterSave:true},blob};
   jobs.current.set(job.meta.id,job);setWaiting(jobs.current.size);try{await packingQueue("put",job);}catch{setError("Keep this page open. Browser recovery storage is unavailable.");}
   if(session.current===s){session.current=null;setView(null);setMessage(`Pairing verified for #${job.meta.orderNumber}. Video saving; Packed is confirmed only after upload succeeds.`);focusScanner();queueMicrotask(()=>scanCallbacks.current.drain());}void callbacks.current.retry();
  }catch(e){if(session.current===s){s.finishing=false;cancel();problem((e as Error).message);}}
 }
 callbacks.current.finish=finish;
 function receive(value:string){try{scans.current.push(value);scanCallbacks.current.drain();focusScanner();}catch(e){problem((e as Error).message);}}
 function drain(){if(draining.current)return;draining.current=true;try{while(scans.current.size){const current=session.current;if(current?.finishing||Boolean(current?.shipping))break;processScan(scans.current.shift()!);}}finally{draining.current=false;}}
 scanCallbacks.current={receive,drain};
 function submit(event:FormEvent){event.preventDefault();const value=input.current?.value||"";if(input.current)input.current.value="";receive(value);}
 function processScan(value:string){
  const current=session.current;
  if(current?.item?.plushCharm&&!current.paired){
   if(current.charmStep==="retry")return;
   problem("Wait for NFC verification. Scan the shipping label again when ready.");return;
  }
  // Regular plushies can still buffer all three scans during order lookup.
  if(current?.card&&!/^NFC-\d{6,12}$/i.test(value)&&value.toUpperCase()!==current.card){
   current.shipping=value;publish(current);setError("");setMessage("Shipping scan saved. Checking the order and NFC pairing…");void callbacks.current.finish(current);return;
  }
  if(isPackingCardScan(value,Boolean(current))){
   if(!current){problem("Scan the order barcode first.");return;}
   if(current.card){if(current.card!==value.toUpperCase())problem("This order already has an NFC card. Scan its shipping-label barcode next.");return;}
   current.card=value.toUpperCase();publish(current);setError("");setMessage(current.item?"Checking NFC card…":"NFC scan saved. Waiting for the order lookup…");void callbacks.current.pair(current);return;
  }
  if(current){if(current.barcode.toUpperCase()!==value.toUpperCase())problem("Scan this order's NFC card before the shipping label.");return;}
  if(recordVideo&&(!cameraReady||!stream.current)){scans.current.clear();problem("Start the webcam and microphone, or turn off Record packing video before scanning.");return;}
  if(recordVideo&&!stream.current!.getAudioTracks().some(track=>track.readyState==="live")){setCameraReady(false);problem("Microphone disconnected. Reconnect the webcam and microphone before packing.");return;}
  speech.current.generation++;speech.current.resume=false;audio.current?.pause();window.speechSynthesis?.cancel();
  try{
   const mimeType=recordVideo?["video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(type=>MediaRecorder.isTypeSupported(type)):undefined;const recorder=recordVideo?new MediaRecorder(stream.current!,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:800000,audioBitsPerSecond:96000}):null;
   const now=performance.now(),s:Session={id:crypto.randomUUID(),barcode:value,startedAt:now,epoch:performance.timeOrigin+now,recorder,shipping:"",verifiedAt:0,chunks:[],item:null,card:"",paired:false,pairing:false,finishing:false,cancelled:false,timer:setTimeout(()=>cancel("Packing session expired. Scan the order, NFC card and shipping label again."),recordVideo?warehouseMaxDurationMs:15*60*1000)};
   if(recorder){recorder.ondataavailable=event=>{if(event.data.size)s.chunks.push(event.data);};recorder.onerror=()=>{if(session.current===s){cancel();problem("The webcam could not record. Reconnect it and scan again.");}};recorder.start(1000);}session.current=s;setView({...s});setSeconds(0);setError("");setMessage(recorder?"Recording started. Checking the order…":"Checking the order…");played.current="";
   const cached=manifest.current.filter(item=>matchesProductionBarcode({id:item.order_id,orderNumber:item.order.orderNumber},value));
   if(cached.length===1){s.item=cached[0];const entry=audioCache.current.get(cached[0].order_id);if(entry)playUrl(entry.url,s);s.item=null;}
   void request("/api/production-tracking/warehouse?scanBarcode="+encodeURIComponent(value)).then(async data=>{
    if(session.current!==s||s.cancelled)return;const item=data.item as Item|null;if(!item)throw Error("Order barcode not recognised. Scan an individual packing slip.");s.item={...item,batchId:cached.find(row=>row.order_id===item.order_id)?.batchId};void playOrder(s.item,s);
    if(item.plushCharm){void writeCharm(s);return;}
    publish(s);setMessage(s.card?"Order loaded. Checking the saved NFC scan…":"Order loaded. Scan its NFC card while packing.");void callbacks.current.pair(s);
   }).catch(e=>{if(session.current===s){cancel();problem(e.message);}});
  }catch(e){problem((e as Error).message);}
 }

 const charm=view?.item?.plushCharm;
 const charmStep=view?.charmStep||"checking";
 return <section className={styles.station} aria-label="Warehouse packing station">
  <header className={styles.heading}><div><span className={styles.kicker}>WAREHOUSE PACKING STATION</span><h2>Scan. Pair. Pack.</h2><p>Scan the order first. Tap a plush charm on the reader or scan a plushie’s NFC sticker. Then scan the shipping label.</p></div><span className={view?styles.live:styles.badge}>{view?view.recorder?`● RECORDING · ${seconds}s`:"PACKING IN PROGRESS":recordVideo?cameraReady?"CAMERA READY":"SET UP CAMERA":"SCANNER READY"}</span></header>
  <label className={styles.recordOption}><input type="checkbox" checked={recordVideo} disabled={Boolean(view)||connecting} onChange={e=>{setRecordVideo(e.target.checked);if(!e.target.checked){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setCameraReady(false);}focusScanner();}}/>Record packing video (optional)</label>
  <div className={recordVideo?styles.layout:styles.scannerLayout}><div className={styles.preview} hidden={!recordVideo}><video ref={video} autoPlay muted playsInline/>{!cameraReady&&<span>Overhead packing camera</span>}{view&&<strong>{view.item?"#"+view.item.order.orderNumber:view.barcode} · {view.finishing?"Saving the packing video":view.paired?"Scan the shipping label":charm?charmInstructions[charmStep]:"Scan the NFC card"}</strong>}</div>
  <div className={styles.controls}>{recordVideo&&<><label>Webcam<select aria-label="Packing webcam" value={device} disabled={connecting||Boolean(view)} onChange={e=>{setDevice(e.target.value);if(cameraReady)void startCamera(e.target.value);}}><option value="">Default webcam</option>{devices.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label||"Webcam"}</option>)}</select></label><label>Microphone<select aria-label="Packing microphone" value={microphone} disabled={connecting||Boolean(view)} onChange={e=>{setMicrophone(e.target.value);if(cameraReady)void startCamera(device,e.target.value);}}><option value="">Default microphone</option>{microphones.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label||"Microphone"}</option>)}</select></label><button type="button" className="button secondary" disabled={connecting||Boolean(view)} onClick={()=>void startCamera()}>{connecting?"Connecting…":cameraReady?"Reconnect webcam + microphone":"Start webcam + microphone"}</button><small>{cameraReady?"Microphone recording enabled · ":"Allow camera and microphone access · "}</small></>}<small>Scanner ready · {readyAudio} of {audioTotal} order recordings preloaded{preparingAudio?" · preparing…":""}</small>
  {audioFailed>0&&<small>{audioFailed} order recording{audioFailed===1?"":"s"} unavailable. Check the saved audio or retry.</small>}<button type="button" className="button secondary" disabled={preparingAudio} onClick={()=>void prepareQueueAudio()}>{preparingAudio?"Preparing all order audio…":"Refresh order audio"}</button>
  {charm&&<div className={styles.charm} data-ready={view?.paired} role="status">
    <span>PLUSH CHARM · #{view?.item?.order.orderNumber} · {view?.item?.order.character}</span>
    <strong>{charmInstructions[charmStep]}</strong>
    {charmStep==="retry"&&<>
     <small>{error}</small>
     <div><a className="button secondary" href="meaningful-nfc-helper://start">Start NFC Helper</a>
     <button type="button" className="button primary" onClick={()=>{const current=session.current;if(current)void writeCharm(current);focusScanner();}}>Retry NFC</button></div>
    </>}
  </div>}
  <form onSubmit={submit}><label>Scan order, NFC card or shipping label<input ref={input} autoFocus autoComplete="off" placeholder={charm?view?.paired?"Scan shipping label":"Waiting for NFC verification…":"Order → NFC card → shipping label"}/></label><button type="submit" className="button primary" disabled={Boolean(view?.finishing||charm&&!view?.paired)}>Read scan</button></form>
  <div className={styles.steps}><div><span>1</span><strong>{view?view.item?"#"+view.item.order.orderNumber:view.barcode:"Order scan"}</strong><small>{view?.item?[view.item.order.plushName,view.item.order.character].filter(Boolean).join(" · "):view?"Saved · loading order…":recordVideo?"Starts video and plays the order audio":"Plays the order audio"}</small></div><div><span>2</span><strong>{view?.card||(charm?"Charm NFC":"NFC card")}</strong><small>{charm?(view?.paired?"Written and verified ✓":"Waiting for a verified tap"):view?.paired?"Paired ✓":view?.pairing?"Checking pairing…":view?.card?"Scan saved · waiting for order":view?.item?"Scan the NFC sticker":"Follow the prompt after scanning the order"}</small></div><div><span>3</span><strong>{view?.shipping||"Shipping label"}</strong><small>{charm&&!view?.paired?"Locked until NFC verification":view?.shipping?"Scan saved · verifying…":recordVideo?"Scan to verify the label and save the video":"Scan to verify the label and mark Packed"}.{!charm&&" Scan the next order without clicking."}</small></div></div>
  <audio ref={audio} controls preload="auto" className={styles.audio}/>{loadingAudio&&<small>Loading this order’s audio…</small>}{view&&!view.finishing&&charmStep!=="writing"&&charmStep!=="saving"&&<button type="button" className="button secondary" onClick={()=>cancel()}>Cancel this parcel</button>}</div></div>
  {message&&<p role="status" className={styles.status}>{message}</p>}{error&&charmStep!=="retry"&&<p role="alert" className={styles.error}>{error}</p>}{waiting>0&&<div className={styles.waiting}><strong>{waiting} packing video{waiting===1?"":"s"} waiting to save</strong><p>Keep this station open. Orders move to Packed only after their verified video is saved.</p><button className="button secondary" onClick={()=>void callbacks.current.retry()}>Retry saving</button></div>}
 </section>;
}
