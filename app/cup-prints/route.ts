export const dynamic = "force-dynamic";
export function GET() {
 return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Cup prints · Meaningful Plushies Fulfilment</title>
<link rel="icon" href="/cup-assets/ejs-schoole.webp">
<link rel="stylesheet" href="/cup-assets/fonts.css">
<link rel="stylesheet" href="/cup-assets/prints.css">
</head>
<body>
<header><div class="shell mast"><a href="/" class="back"><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Fulfilment</a><div class="brand"><img src="/cup-assets/ejs-schoole.webp" alt="EJS Elegant Jewellery Schoole"><b>Cup Studio</b></div><a href="/ejs-cup" target="_blank" rel="noopener" class="studio">Customer page <svg viewBox="0 0 24 24"><path d="M6 18 18 6M7 6h11v11"/></svg></a></div></header>
<main class="shell">
 <section id="gate">
 <div class="seal"><svg viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3M4 10h16v11H4zM12 14v3"/></svg></div>
 <h1>Cup prints</h1><p id="gateText">Checking your Fulfilment sign-in…</p>
 <a href="/" class="cta" id="signIn" hidden>Open Fulfilment</a>
 </section>
 <section id="queue" hidden>
  <div class="row heading"><div><h1>Cup prints</h1><p>Select designs to lay them out on A4.</p></div>
    <button id="refresh" class="outline"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2 7M20 5v6h-6"/></svg>Refresh</button></div>
  <div class="columns">
   <section>
    <div class="row tools">
     <div class="tabs"><button id="todo" aria-pressed="true">To print <b>0</b></button><button id="done" aria-pressed="false">Printed <b>0</b></button></div>
     <label class="search"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg><input id="find" placeholder="Name or reference" aria-label="Search by name or reference" type="search"></label>
    </div>
    <div class="row summary"><label><input type="checkbox" id="all"> Select this page</label><span id="range"></span></div>
    <div id="cards"></div>
    <div class="blank" id="empty" hidden>
     <img src="/cup-assets/ejs-schoole.webp" alt=""><h2 id="emptyTitle">No designs waiting</h2><p id="emptyText">Submitted designs will appear here.</p>
     <a href="/ejs-cup" target="_blank" rel="noopener">Open customer page ↗</a>
    </div>
    <div class="row pages" id="pagination" hidden><button id="prev" class="outline">Previous</button><span id="current"></span><button class="outline" id="next">Next</button></div>
   </section>
   <aside>
    <div class="row"><h2>A4 layout</h2><button class="text" id="clear" disabled>Clear</button></div>
    <p id="total" aria-live="polite">0 designs selected</p>
    <div class="tray">
     <div id="paper"><div></div><div></div><div></div></div>
     <div class="row" id="sheets"><button id="earlier" aria-label="Previous sheet">‹</button><small id="counter"></small><button id="later" aria-label="Next sheet">›</button></div>
    </div>
    <label class="mirror"><input type="checkbox" id="mirror">Mirror for sublimation</label>
    <p id="mirrorHelp">Leave off if your printer already mirrors.</p>
    <button class="cta" id="export" disabled><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>Download A4 PDF</span></button>
    <button class="outline" id="mark" disabled>Mark as printed</button>
    <p class="tip">Print on A4 at <b>100% / Actual size</b>. Each wrap measures 20 × 9 cm.</p>
   </aside>
  </div>
 </section>
</main>
<dialog id="detail">
 <div class="row"><h2 id="person"></h2><button id="close" aria-label="Close">×</button></div><p id="ref"></p>
 <img id="full" alt="Full 20 by 9 centimetre print design">
 <div class="row actions"><button class="text danger" id="remove">Delete</button><button class="outline" id="one">Download PNG</button></div>
</dialog>
<div id="message" role="status" hidden></div>
<script src="/cup-assets/a4.js"></script>
<script src="/cup-assets/prints.js?v=schoole1"></script>
</body></html>
`, {headers:{
  "Content-Type":"text/html; charset=utf-8",
  "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex, nofollow",
  "Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
 }});
}
