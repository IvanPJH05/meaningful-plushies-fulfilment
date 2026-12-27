"use client";
import { useRef, useState } from "react";
import { compactOrderLabel } from "@/lib/table-layout";
import { matchBatchLabel } from "@/lib/fulfilment-batches";
import { trackingCode } from "@/lib/warehouse-packing";
import { batchLabelReady, needsSingaporeInsert } from "@/lib/batch-label";
import { productionBatchLabel, type BatchChecklist, type ProductionBatch, type ProductionItem, type PreparationTask } from "@/lib/production-tracking";
import type { Order } from "@/lib/types";
import { DailyProductionProgress } from "./daily-production-progress";
import { TikTokShippingPanel } from "./tiktok-shipping-panel";
import styles from "./production-checklist.module.css";

type Props = {
  token: string;
  admin: boolean;
  batch: ProductionBatch;
  checklist: BatchChecklist;
  items: ProductionItem[];
  request: (path: string, body: object) => Promise<unknown>;
  reload: () => Promise<unknown>;
  onPrint: (orders: Order[]) => Promise<unknown>;
  onPrintSpeakerTags: (orders: Order[]) => Promise<boolean>;
  downloadAudio: (progress: (completed: number) => void) => Promise<void>;
  onExit: (closed: boolean) => void;
  decide: (item: ProductionItem, action: string, note: string) => Promise<unknown>;
};

export function ProductionLabelPreparation({batch, checklist, items, request, reload, onPrint, onPrintSpeakerTags, downloadAudio, onExit, decide, token, admin}: Props) {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reason, setReason] = useState<Record<string,string>>({});
  const [dragging, setDragging] = useState(false);
  const [opened, setOpened] = useState<Record<string,string>>({});
  const [downloaded, setDownloaded] = useState("");
  const [zipProgress, setZipProgress] = useState<number | null>(null);
  const [zipError, setZipError] = useState("");
  const labelInput = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const zipLock = useRef(false);
  const active = items.filter(i => !i.disposition || i.disposition === "active");
  const orders = active.map(i => ({...i.order, id:i.order_id} as Order));
  const inserts = orders.filter(needsSingaporeInsert).length;
  const readyCount = orders.filter(batchLabelReady).length;
  const labels = orders.length > 0 && readyCount === orders.length;
  const { current, saved } = checklist;
  const voice = downloaded === current.voice || saved.voice === current.voice;
  const tags = saved.tags === current.tags;
  const packing = labels && saved.packing === current.packing;
  const tasks = [tags, labels, packing];
  const completed = tasks.filter(Boolean).length;
  const complete = completed === tasks.length;
  const issueFor = (item: ProductionItem) => item.issue || (item.order?.status === "issue" ? "Flagged for review" : "");
  const issues = active.some(issueFor);
  const downloading = zipProgress !== null;
  const waiting = Boolean(busy) || downloading;
  // Each print endpoint accepts up to 100 rows, while a batch can contain 200.
  const sets = [orders.slice(0,100), orders.slice(100)].filter(rows => rows.length);

  async function run(task: string, work: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(task);
    setError("");
    setMessage("");
    try { await work(); }
    catch (e) { setError((e as Error).message); }
    finally { lock.current = false; setBusy(""); }
  }

  async function save(task: PreparationTask | "close") {
    await request("", {action:"checklist", batchId:batch.id, task, expected:current[task === "close" ? "packing" : task]});
    if (task === "close") onExit(true);
    else await reload();
  }

  // Audio can take minutes. Keep label uploads and PDF printing available throughout.
  async function voiceZip() {
    if (zipLock.current) return;
    zipLock.current = true;
    setZipProgress(0);
    setZipError("");
    try {
      await downloadAudio(setZipProgress);
      // The optional download can finish even after the batch has been closed.
      setDownloaded(current.voice);
    } catch (e) { setZipError((e as Error).message); }
    finally { zipLock.current = false; setZipProgress(null); }
  }

  async function upload(files: File[]) {
    const pending = new Map<string,{orderId:string; version:number; url:string; fileName:string; source:string}>();
    const unmatched: string[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/shipping-labels", {method:"POST",body:form});
      const result = await response.json();
      if (!response.ok || !result.ok) throw Error(result.error || "Could not read the PDF.");
      for (const label of result.labels) {
        const matches = matchBatchLabel(orders,label);
        if (!matches.length) unmatched.push(file.name+" p. "+label.page);
        for (const order of matches) {
          if (batchLabelReady(order)) continue;
          if (!trackingCode(order.trackingNumber) && !label.trackingNumber) {
            unmatched.push(compactOrderLabel(order)+" (check the waybill and save tracking)");
            continue;
          }
          if (label.trackingNumber && trackingCode(order.trackingNumber) && label.trackingNumber !== trackingCode(order.trackingNumber)) {
            unmatched.push(compactOrderLabel(order)+" (tracking conflict)");
            continue;
          }
          const previous = pending.get(order.id);
          if (previous && previous.url !== label.url) throw Error("Two different labels match "+compactOrderLabel(order)+". Check the PDFs and try again.");
          const item = active.find(i => i.order_id === order.id)!;
          pending.set(order.id, {orderId:order.id,version:item.version,url:label.url,fileName:label.fileName,source:label.source});
        }
      }
    }
    if (pending.size) {
      await request("", {action:"pair_labels",batchId:batch.id,labels:[...pending.values()]});
      await reload();
    }
    setMessage(pending.size+" new labels paired."+(unmatched.length ? " Unmatched pages: "+unmatched.join(", ") : ""));
  }

  async function printPart(task: "tags" | "packing", n: number) {
    const success = await (task === "tags" ? onPrintSpeakerTags(sets[n]) : onPrint(sets[n]));
    if (!success) throw Error("Couldn’t open the PDF. Check pop-up permissions and try again.");
    // Count each part once, and only for the version that was actually printed.
    const next = {...opened, [task+n]:current[task]};
    setOpened(next);
    if (saved[task] !== current[task] && sets.every((_, index) => next[task+index] === current[task])) {
      await save(task);
    }
  }

  async function printTikTok(rows: Order[]) {
    const success = await onPrint(rows);
    if (!success) return false;
    // A subset printed in the TikTok panel cannot complete a mixed batch.
    if (labels && !packing && rows.length === orders.length && orders.every(order =>
      rows.some(row => row.id === order.id && row.shippingLabelUrl === order.shippingLabelUrl &&
        trackingCode(row.trackingNumber) === trackingCode(order.trackingNumber)))) {
      await save("packing");
    }
    return true;
  }

  function printRow(task: "tags" | "packing") {
    const speaker = task === "tags";
    const done = speaker ? tags : packing;
    const enabled = speaker || labels;
    const partOpened = (n: number) => opened[task+n] === current[task];
    const partial = sets.length > 1 && sets.some((_, n) => partOpened(n)) && !sets.every((_, n) => partOpened(n));
    const name = speaker ? "Speaker order IDs" : "Packing slips + shipping labels";
    return <div className={styles.row}>
      <label>
        <input type="checkbox" checked={done} disabled/>
        <span><strong>{name}</strong><small>{done ? "PDF ready" : !enabled ? "Attach all shipping labels first." : partial ? "Open the remaining PDF to finish." : speaker ? "20 × 10 mm · Print at actual size." : "Each slip is followed by its label."}</small></span>
      </label>
      <div className={styles.buttons}>{sets.map((rows,n) =>
        <button key={n} className="button secondary" disabled={!enabled || Boolean(busy)}
          onClick={() => void run(task+n, () => printPart(task,n))}>
          {busy === task+n ? "Preparing PDF…" : (done || (partial && partOpened(n)) ? "Reprint" : "Print")+(speaker ? " speaker IDs" : " slips + labels")+(sets.length > 1 ? " · "+(n+1)+"/"+sets.length : "")}
        </button>)}</div>
    </div>;
  }

  return <div className="batch-workspace">
    <DailyProductionProgress step={4}/>
    <section className={"card batch-step "+styles.checklist}>
      <div className={styles.heading}>
        <div><h2>{productionBatchLabel(batch.batch_number)}</h2><span aria-live="polite">{orders.length} orders · {completed} of {tasks.length} tasks done</span></div>
        <div className={styles.buttons}>
          <button className="button secondary" disabled={waiting} onClick={() => void run("refresh",reload)}>Refresh</button>
          <button className="button secondary" disabled={waiting} onClick={() => onExit(false)}>Back to batches</button>
        </div>
      </div>
      <progress className={styles.progress} aria-label="Batch tasks completed" max={tasks.length} value={completed}/>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {printRow("tags")}
      <div className={styles.row+" "+(dragging ? styles.dragging : "")}
        onDragOver={e=>{e.preventDefault();if(!busy&&!labels)setDragging(true);}} onDragLeave={()=>setDragging(false)}
        onDrop={e=>{e.preventDefault();setDragging(false);if(!busy&&!labels)void run("upload",()=>upload(Array.from(e.dataTransfer.files)));}}>
        <label><input type="checkbox" checked={labels} disabled/><span><strong>Shipping labels</strong>
          <small>{readyCount}/{orders.length} ready{inserts > 0 && " · "+inserts+" Singapore"}{!labels && " · Drop J&T or TikTok PDFs here."}</small></span></label>
        <div className={styles.buttons}>
          {admin && orders.some(o=>o.salesChannel==="tiktok") && <TikTokShippingPanel orders={orders} token={token} onChanged={reload} onPrint={printTikTok} disabled={Boolean(busy)}/>}
          <button className="button secondary" disabled={Boolean(busy)||labels} onClick={()=>labelInput.current?.click()}>{busy==="upload"?"Pairing…":"Attach PDFs"}</button>
          <input ref={labelInput} hidden type="file" aria-label="Upload shipping labels" accept="application/pdf,.pdf" multiple
            onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";if(files.length)void run("upload",()=>upload(files));}}/>
        </div>
      </div>
      {message && <p role="status">{message}</p>}
      {printRow("packing")}
      <div className={styles.footer}>
        <span>{issues ? "Review the flagged orders below before closing." : complete ? "Check your printouts, then close the batch to send the remaining orders to sewing." : "Print tasks check off when their PDFs open. You close the batch manually."}</span>
        <button className="button primary" disabled={Boolean(busy) || issues || !complete} onClick={()=>void run("close",()=>save("close"))}>{busy==="close"?"Closing…":"Close batch"}</button>
      </div>
      <div className={styles.row+" "+styles.optional}>
        <span><strong>Voice ZIP (optional)</strong>
          <small role="status">{downloading ? "Preparing "+zipProgress+" of "+orders.length+" recordings…" : voice ? "Download started. You can download again." : "You can also download the recordings from batch history."}</small></span>
        <button className="button secondary" disabled={downloading || ["close","decision","refresh"].includes(busy)} onClick={() => void voiceZip()}>
          {downloading ? "Preparing ZIP…" : voice ? "Download ZIP again" : "Download voice ZIP"}
        </button>
      </div>
      {zipError && <p role="alert" className={styles.error}>{zipError}</p>}
    </section>
    <section className={"card batch-step "+styles.orders}>
      <h2>Batch orders</h2>
      {active.map((item,index)=><article key={item.id}>
        <div><strong>{orders[index].orderNumber ? compactOrderLabel(orders[index]) : item.order_id}</strong>
          {issueFor(item) && <span className={styles.error}> · {issueFor(item)}</span>}{item.carried_issue && " · Carried forward"}</div>
        <span className={batchLabelReady(orders[index]) ? styles.paired : styles.missing}>
          {needsSingaporeInsert(orders[index]) ? "Singapore order · Prints automatically" :
            batchLabelReady(orders[index]) ? "Label paired · "+orders[index].trackingNumber :
            orders[index].shippingLabelUrl ? "Tracking missing · Check waybill" : "Label missing"}
        </span>
        <details><summary>Cannot include this order?</summary>
          <label>Reason <input value={reason[item.id]||""} maxLength={1000} onChange={e=>setReason(v=>({...v,[item.id]:e.target.value}))}/></label>
          {["defer","remove"].map(action=><button key={action} className="button secondary" disabled={waiting||(reason[item.id]||"").trim().length<3}
            onClick={()=>void run("decision",async()=>{await decide(item,action,reason[item.id]);if(active.length===1)onExit(false);})}>
            {action==="defer"?"Leave for tomorrow":"Remove from queue"}</button>)}
        </details>
      </article>)}
    </section>
  </div>;
}
