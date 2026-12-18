"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { productionBatchCreatedAt, productionBatchLabel } from "@/lib/production-tracking";
import type { SpeakerBatch, SpeakerOrder } from "@/lib/speaker-batches";
import { useLanguage } from "./dashboard-language";
import styles from "./speaker.module.css";

const Recorder = dynamic(()=>import("./speaker-recorder").then(m=>m.SpeakerRecorder));

export function SpeakerWorkspace({token,archive=false}:{token:string;archive?:boolean}){
  const {t}=useLanguage();
  const top=useRef<HTMLDivElement>(null);
  const [selected,select]=useState<SpeakerBatch|null>(null);
  const [batches,setBatches]=useState<SpeakerBatch[]|null>(null);
  const [orders,setOrders]=useState<SpeakerOrder[]|null>(null);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [refresh,setRefresh]=useState(0);
  const [canImport,setCanImport]=useState(false);

  useEffect(()=>{
    const controller=new AbortController();
    let pending=false;
    async function update(){
      if(pending || document.hidden)return;
      pending=true;
      try{
        const query=selected?"batch="+encodeURIComponent(selected.id):"archive="+Number(archive);
        const response=await fetch("/api/production-tracking/speakers?"+query,{
          headers:{Authorization:"Bearer "+token},cache:"no-store",
          signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])
        });
        const data=await response.json();
        if(!response.ok)throw Error(data.error);
        if(controller.signal.aborted)return;
        setError("");
        if(!selected){setBatches(data.batches);return;}
        const rows:SpeakerOrder[]=data.orders;
        if(!rows.length || rows.every(o=>o.packed)!==archive){
          setNotice(rows.length && !archive?"All orders packed. This batch is now in the speaker archive.":"This batch has changed. The list has been updated.");
          setBatches(null);select(null);setOrders(null);return;
        }
        setCanImport(data.canImport===true);
        setOrders(rows);
      }catch{
        if(!controller.signal.aborted)setError("Could not refresh packing status. Try again.");
      }finally{pending=false;}
    }
    void update();
    const timer=setInterval(update,30000);
    document.addEventListener("visibilitychange",update);
    window.addEventListener("focus",update);
    return ()=>{
      controller.abort();clearInterval(timer);
      document.removeEventListener("visibilitychange",update);
      window.removeEventListener("focus",update);
    };
  },[selected,archive,token,refresh]);

  useEffect(()=>{if(selected)top.current?.scrollIntoView({block:"start"});},[selected]);
  return <div ref={top} className={styles.workspace}>
    <div className={styles.toolbar}>
      {selected ? <button onClick={()=>{select(null);setOrders(null);setBatches(null);}}>← {t(archive?"Speaker archive":"Back to batches")}</button>
      : <h2>{t(archive?"Speaker archive":"Choose a batch")}</h2>}
      {selected && <strong>{productionBatchLabel(selected.batch_number)}</strong>}
      {(!selected||error)&&<button onClick={()=>setRefresh(n=>n+1)}>{t("Refresh")}</button>}
    </div>
    {notice && <p role="status">{t(notice)}</p>}
    {error && <p className={styles.warning} role="alert">{t(error)}</p>}
    {!selected ? <>
      <p>{t(archive?"All orders in these batches are packed. Open one to replay a recording.":"When every order is packed, the batch moves to Batches & history → Speaker archive.")}</p>
      {!batches && !error && <p role="status">{t("Loading batches…")}</p>}
      {batches?.length===0 && <section className={styles.blank}>{t(archive?"No archived recordings yet.":"No batches waiting for packing.")}</section>}
      {batches?.map(batch=><button key={batch.id} className={styles.batch} onClick={()=>{setNotice("");select(batch);}}>
        <span><strong>{productionBatchLabel(batch.batch_number)}</strong><small>{productionBatchCreatedAt(batch.created_at)}</small></span>
        <span className={styles.count}>{batch.packed} / {batch.total} {t("packed")}
          <progress value={batch.packed} max={batch.total} aria-label={t("Packed orders")} />
        </span>
        <span className={styles.open}>{t(archive?"Review":"Open batch")} →</span>
      </button>)}
    </> : orders ? <Recorder key={selected.id} token={token} batch={selected} orders={orders} archive={archive} canImport={canImport} />
      : !error && <p role="status">{t("Loading orders…")}</p>}
  </div>;
}
