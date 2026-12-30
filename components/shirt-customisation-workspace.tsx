"use client";

import { useEffect, useState } from "react";

const endpoint = "/api/shirt-customisation";
const capacity = { A4: 3, A1: 27 };
const characters: Record<string, string> = { tootsie: "Tootsie", dinosaur: "Billy", hunnie: "Hunnie", "dragon-warrior": "Dragon Warrior" };
type Paper = keyof typeof capacity;
type LinkOrder = { id: string; orderNumber: string; character: string | null; plushName: string | null };
type Submission = { id: string; reference: string; character: string; submittedAt: string;orderId:string;orderNumber:string;plushName:string;creatorName:string;creatorUsername:string;linkStatus:"linked"|"awaiting_order"|"review"|"test" };
const canPrint=(item:Submission)=>item.linkStatus==="linked"||item.linkStatus==="test";

async function check(response: Response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "The request could not be completed.");
  }
  return response;
}

export function ShirtCustomisationWorkspace({ token }: { token: string }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [next, setNext] = useState<string>();
  const [page, setPage] = useState<string[]>([]);
  const [paper, setPaper] = useState<Paper>("A4");
  const [inviteUrl, setInviteUrl] = useState("");
  const [linkMode, setLinkMode] = useState("reference");
  const [reference, setReference] = useState("");
  const [linkCharacter, setLinkCharacter] = useState("dinosaur");
  const [orders, setOrders] = useState<LinkOrder[]>([]);
  const [orderId, setOrderId] = useState("");
  const [pdf, setPdf] = useState<{ url: string; paper: Paper }>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const cursor = page.at(-1);

  useEffect(() => {
    const controller = new AbortController();
    const url = cursor ? `${endpoint}?before=${encodeURIComponent(cursor)}` : endpoint;
    setBusy(true);
    setNotice("");
    fetch(url, { headers: { "x-dashboard-session": token }, signal: controller.signal })
      .then(check).then(response => response.json()).then(data => {
        setSubmissions(data.submissions);
        setNext(data.next ?? undefined);
        setSelected([]);
        setPdf(undefined);
      }).catch(error => {
        if (!controller.signal.aborted) {
          setSubmissions([]);
          setSelected([]);
          setNext(undefined);
          setNotice(error.message);
        }
      }).finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [token, cursor, refresh]);

  useEffect(() => () => { if (pdf) URL.revokeObjectURL(pdf.url); }, [pdf]);

  async function findOrder() {
    setBusy(true);
    setNotice("");
    setOrders([]);
    setOrderId("");
    setInviteUrl("");
    try {
      const response = await check(await fetch(`${endpoint}?action=orders&reference=${encodeURIComponent(reference)}`, {
        headers: { "x-dashboard-session": token },
      }));
      const data = await response.json();
      setOrders(data.orders);
      if (data.orders.length === 1 && data.orders[0].character) setOrderId(data.orders[0].id);
      if (!data.orders.length) setNotice("No matching order found. Check the number or choose Reference code to create a test link.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not find this order.");
    } finally { setBusy(false); }
  }

  async function createLink() {
    setBusy(true);
    setNotice("");
    try {
      const response = await check(await fetch(`${endpoint}?action=invite`, {
        method: "POST", headers: { "x-dashboard-session": token, "Content-Type": "application/json" },
        body: JSON.stringify({ mode: linkMode, reference, character: linkCharacter, orderId }),
      }));
      const { invite, storefront } = await response.json();
      const uploadPage = storefront ?? `${window.location.origin}/shirt-test/index.html`;
      setInviteUrl(`${uploadPage}#invite=${invite}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create the link.");
    } finally {
      setBusy(false);
    }
  }

  async function generatePdf() {
    setBusy(true);
    setNotice("");
    setPdf(undefined);
    try {
      const response = await check(await fetch(`${endpoint}?action=print`, {
        method: "POST",
        headers: { "x-dashboard-session": token, "Content-Type": "application/json" },
        body: JSON.stringify({ paper, ids: submissions.filter(entry => selected.includes(entry.id)).map(entry => entry.id) }),
      }));
      setPdf({ url: URL.createObjectURL(await response.blob()), paper });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not prepare the print batch.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="shirt-workspace">
    <div className="shirt-workspace-panel">
      <div><h2>Customer customiser link</h2><p>Use an order number or your own reference code. Links work for seven days.</p></div>
      <div className="shirt-workspace-actions">
        <label>Link to <select value={linkMode} disabled={busy} onChange={event => {
          setLinkMode(event.target.value); setOrders([]); setOrderId(""); setInviteUrl("");
        }}><option value="reference">Reference code</option><option value="order">Order</option></select></label>
        <label>{linkMode === "order" ? "Order number" : "Reference code"} <input value={reference} maxLength={61}
          placeholder={linkMode === "order" ? "e.g. 2169" : "e.g. SAMPLE-MILO"}
          onChange={event => { setReference(event.target.value); setOrderId(""); setOrders([]); setInviteUrl(""); }} /></label>
        {linkMode === "order" ? <>
          <button type="button" className="button secondary" disabled={busy || !reference.trim()} onClick={findOrder}>Find order</button>
          {!!orders.length && <label>Plushie <select value={orderId} onChange={event => { setOrderId(event.target.value); setInviteUrl(""); }}>
            <option value="">Choose the plushie</option>
            {orders.map(order => <option key={order.id} value={order.id} disabled={!order.character}>
              #{order.orderNumber} · {order.plushName || order.id} · {order.character ? characters[order.character] : "Character unavailable"}
            </option>)}
          </select></label>}
        </> : <label>Character <select value={linkCharacter} onChange={event => { setLinkCharacter(event.target.value); setInviteUrl(""); }}>
          {Object.entries(characters).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select></label>}
        <button type="button" className="button secondary" disabled={busy || !reference.trim() || linkMode === "order" && !orderId} onClick={createLink}>
          {linkMode === "order" ? "Create order link" : "Create reference link"}
        </button>
      </div>
      {inviteUrl && <div className="shirt-workspace-link">
        <input aria-label="Customer customiser link" readOnly value={inviteUrl} onFocus={event => event.currentTarget.select()} />
        <button type="button" className="button secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(inviteUrl); setNotice("Link copied."); }
          catch { setNotice("Select and copy the URL from the link field."); }
        }}>Copy link</button>
        <a href={inviteUrl} target="_blank" rel="noreferrer">Open customiser</a>
      </div>}
    </div>
    <div className="shirt-workspace-panel">
      <div><h2>Shirt orders &amp; print queue</h2><p>VIP shirts link to confirmed orders using their creator sample code. Order numbers print in the cutting margin. Select up to 54 designs and print at 100% / Actual Size.</p></div>
      <button type="button" className="button secondary" disabled={busy} onClick={() => { setPage([]); setRefresh(value => value + 1); }}>Refresh queue</button>
      <div className="shirt-workspace-actions">
        <label>Paper <select value={paper} disabled={busy} onChange={event => setPaper(event.target.value as Paper)}>
          <option value="A4">A4 · 3 per sheet</option><option value="A1">A1 · 27 per sheet</option>
        </select></label>
        <button type="button" className="button secondary" disabled={busy || !submissions.length} onClick={() => {
          const first = submissions.filter(canPrint).slice(0, capacity[paper]).map(item => item.id);
          setSelected(first);
        }}>Select one sheet</button>
        <button type="button" className="button primary" disabled={busy || !selected.length} onClick={generatePdf}>
          Generate PDF ({selected.length})
        </button>
      </div>
      <table className="shirt-workspace-table">
        <thead><tr><th>Select</th><th>Order</th><th>Plushie</th><th>Creator</th><th>Shirt reference</th><th>Character</th><th>Received</th></tr></thead>
        <tbody>{submissions.map(item => <tr key={item.id}>
          <td><input type="checkbox" aria-label={`Select ${item.reference}`} disabled={busy || !canPrint(item) || selected.length >= 54 && !selected.includes(item.id)}
            checked={selected.includes(item.id)} onChange={event => {
              const checked = event.currentTarget.checked;
              setSelected(current => checked ? [...current, item.id] : current.filter(id => id !== item.id));
            }} /></td>
          <td>{item.orderNumber?<strong>#{item.orderNumber.replace(/^#/,"")}</strong>:item.linkStatus==="awaiting_order"?"Awaiting order":item.linkStatus==="review"?"Order link needs review":"Test design"}</td>
          <td>{item.plushName||"—"}</td>
          <td>{item.creatorName&&<div>{item.creatorName}</div>}{item.creatorUsername&&<div>@{item.creatorUsername.replace(/^@/,"")}</div>}{!item.creatorName&&!item.creatorUsername&&"—"}</td>
          <td title={item.orderId?"Order item: MPI-"+item.orderId:undefined}>{item.reference}</td><td>{characters[item.character]}</td>
          <td>{new Intl.DateTimeFormat("en-MY", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" }).format(new Date(item.submittedAt))}</td>
        </tr>)}</tbody>
      </table>
      {submissions.some(item=>!canPrint(item))&&<p>VIP designs awaiting an order or needing a link review cannot be printed until their order is confirmed.</p>}
      {!submissions.length && <p>{busy ? "Loading shirt designs…" : "No test designs on this page yet."}</p>}
      {(cursor || next) && <div className="shirt-workspace-actions">
        <button type="button" className="button secondary" disabled={busy || !cursor} onClick={() => setPage(value => value.slice(0, -1))}>Newer designs</button>
        <button type="button" className="button secondary" disabled={busy || !next} onClick={() => { if (next) setPage(value => [...value, next]); }}>Older designs</button>
      </div>}
    </div>
    <p role="status">{notice}</p>
    {pdf && <div className="shirt-workspace-panel">
      <h2>{pdf.paper} print preview</h2>
      <a href={pdf.url} download={`shirt-tests-${pdf.paper}.pdf`}>Download PDF</a>
      <iframe className="shirt-workspace-pdf" src={pdf.url} title="Shirt print batch PDF" />
    </div>}
  </section>;
}
