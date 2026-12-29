// Static shell only. No sales data, sign-in credentials or user input in the HTML.
export const display = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#e6f3fb">
  <meta name="robots" content="noindex,nofollow,noarchive">
  <title>Plushies sold · Meaningful Plushies</title>
  <link rel="stylesheet" href="/mp-counter/style.css">
  <script defer src="/mp-counter/display.js"></script>
</head>
<body>
  <div class="scene" aria-hidden="true">
    <div class="cloud far left"></div><div class="cloud far right"></div>
    <svg class="sky" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice">
      <defs>
        <path id="star" d="M0-14Q1-2 11 0Q1 2 0 14Q-1 2-11 0Q-1-2 0-14" fill="#edb454"/>
        <path id="heart" d="M0 8C-21-5-5-15 0-6C5-15 21-5 0 8" fill="#ed9c99"/>
      </defs>
      <use href="#star" transform="translate(213 160) rotate(-10) scale(.92)"/>
      <use href="#star" transform="translate(229 148) scale(.43)"/>
      <use href="#star" transform="translate(795 357) rotate(10)"/>
      <use href="#star" transform="translate(809 346) scale(.45)"/>
      <use href="#star" transform="translate(688 80) scale(.57)"/>
      <use href="#star" transform="translate(328 455) scale(.55)"/>
      <use href="#heart" transform="translate(795 174) rotate(16) scale(.84)"/>
      <use href="#heart" transform="translate(207 348) rotate(-18) scale(.96)"/>
      <g fill="#9cbdd0"><circle cx="335" cy="92" r="3"/><circle cx="858" cy="284" r="3.5"/><circle cx="682" cy="446" r="3"/><circle cx="143" cy="252" r="3"/></g>
    </svg>
    <img class="friend billy" alt="" src="/mp-counter/billy.svg">
    <img class="friend tootsie" alt="" src="/mp-counter/tootsie.svg">
    <div class="cloud front left"></div><div class="cloud front right"></div>
  </div>
  <header>
    <span id="state" role="status" data-kind="wait">Connecting</span>
    <div class="tools">
      <button id="about" type="button" aria-label="About the count" title="About the count" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.7v.2"/></svg>
      </button>
      <button id="expand" type="button" aria-label="Full screen" title="Full screen (F)">
        <svg viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M4 15v5h5M15 20h5v-5"/></svg>
      </button>
    </div>
  </header>
  <main>
    <img class="brand" src="/shirt-test/assets/meaningful-plushies-logo.webp" alt="Meaningful Plushies">
    <section id="counter" hidden>
      <h1>Plushies sold</h1>
      <div id="board" aria-hidden="true"></div>
      <output id="total" aria-live="polite" aria-atomic="true"></output>
      <div class="stats">
        <span><strong id="today"></strong> today</span>
        <span><strong id="month"></strong> this month</span>
      </div>
      <div class="milestone">
        <div class="labels"><span id="remaining"></span><span id="goal"></span></div>
        <div class="rail"><div id="progress"><svg viewBox="-12 -12 24 24"><use href="#heart"/></svg></div></div>
      </div>
    </section>
    <section id="gate">
      <h2 id="heading">Plushies sold</h2>
      <p id="message">Checking your dashboard sign-in…</p>
      <noscript>Please enable JavaScript to use the live counter.</noscript>
      <a hidden class="action" id="signin" href="/" target="_blank" rel="noopener">Open dashboard to sign in ↗</a>
      <button hidden class="action" type="button" id="retry">Try again</button>
    </section>
  </main>
  <dialog id="details" aria-labelledby="infoHeading">
    <form method="dialog"><button aria-label="Close" title="Close"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button></form>
    <h2 id="infoHeading">About the count</h2>
    <p id="since"></p>
    <p>Each full-size plushie in an accepted fulfilment order counts once, including manual and cash-on-delivery orders. A two-plushie set counts as two.</p>
    <p>Charms, registered free samples, cancellations, fully refunded orders and unresolved issues are excluded. A partial refund alone doesn’t remove a plushie.</p>
    <p>Updates every 20 seconds while visible. Sales appear after they reach fulfilment. Daily and monthly counts use Malaysia time.</p>
    <p id="checked"></p>
    <button type="button" id="refresh" class="action">Refresh now</button>
  </dialog>
</body>
</html>`;
