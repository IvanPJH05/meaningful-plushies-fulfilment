(() => {
  "use strict";
  const byId = (name) => document.getElementById(name);
  const sessionKey = "meaningful-plushies-dashboard-session";
  const formatter = new Intl.NumberFormat("en-MY");
  const pretty = (number) => formatter.format(number);
  const clock = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur", hour: "numeric", minute: "2-digit", second: "2-digit"
  });
  const calendar = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur"
  });
  const board = byId("board");
  const details = byId("details");
  const expand = byId("expand");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let previous = null;
  let request;
  let timer;
  let lastSuccess = 0;
  let renderedFor = "";

  function getSession() {
    try {
      const current = JSON.parse(localStorage.getItem(sessionKey) || "null");
      return typeof current?.token === "string" ? current.token : "";
    } catch { return ""; }
  }

  function state(kind, label) {
    byId("state").dataset.kind = kind;
    byId("state").textContent = label;
  }

  function clearCount() {
    byId("counter").hidden = true;
    board.replaceChildren();
    for (const id of ["today", "month", "total", "since", "checked", "remaining", "goal"]) {
      byId(id).textContent = "";
    }
    byId("progress").style.width = "0%";
    previous = null;
    renderedFor = "";
    lastSuccess = 0;
  }

  function showGate(reason) {
    clearCount();
    const login = reason === "login";
    const unavailable = reason === "offline";
    byId("gate").hidden = false;
    byId("heading").textContent = unavailable ? "Can’t reach the counter" : "Plushies sold";
    byId("message").textContent = login
      ? "Sign in as an admin in the dashboard, then return to this tab. Your count will appear automatically."
      : unavailable ? "We’ll keep trying to reconnect." : "Checking your dashboard sign-in…";
    byId("signin").hidden = !login;
    byId("retry").hidden = !unavailable;
    byId("refresh").hidden = login;
    if (login) state("wait", "Private");
    else if (unavailable) state("offline", "Offline");
    else state("wait", "Connecting");
  }

  function drawNumber(value) {
    if (value === previous) return;
    const text = pretty(value);
    const old = previous === null ? "" : pretty(previous);
    const digits = String(value).length;
    const commas = text.length - digits;
    const available = Math.min(innerWidth * .91, innerHeight * 1.36);
    const fit = available / (digits * 1.09 + commas * .255);
    board.style.fontSize = "min(var(--tile), " + fit + "px)";
    const cards = document.createDocumentFragment();
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const card = document.createElement("div");
      card.className = ch === "," ? "comma" : "digit";
      if (ch !== ",") {
        const next = document.createElement("span");
        next.textContent = ch;
        card.append(next);
        const before = old[i + old.length - text.length];
        if (previous !== null && before !== ch && !reducedMotion.matches && next.animate) {
          const direction = value > previous ? 1 : -1;
          const timing = { duration: 590, easing: "cubic-bezier(.23,.82,.25,1)" };
          next.animate([{ transform: "translateY(" + direction * 105 + "%)" }, { transform: "translateY(0)" }], timing);
          if (before && before !== ",") {
            const prior = document.createElement("span");
            prior.setAttribute("aria-hidden", "true");
            prior.textContent = before;
            card.append(prior);
            const slide = prior.animate([{transform: "translateY(0)"}, {transform: "translateY(" + direction * -105 + "%)"}], { ...timing, fill: "forwards" });
            slide.onfinish = () => prior.remove();
          }
        }
      }
      cards.append(card);
    }
    board.replaceChildren(cards);
    byId("total").textContent = text + " plushies sold";
    previous = value;
  }

  function render(snapshot) {
    const { total, today, month, since, checked } = snapshot;
    if (![total, today, month].every(n => Number.isSafeInteger(n) && n >= 0)
        || today > month || month > total || !Number.isFinite(Date.parse(checked))) {
      throw new Error("Incomplete counter data");
    }
    const goal = (Math.floor(total / 1000) + 1) * 1000;
    byId("since").textContent = since ? "Fulfilment records since " + calendar.format(new Date(since + "T00:00:00+08:00")) : "";
    byId("checked").textContent = "Last checked at " + clock.format(new Date(checked)) + " MYT";
    byId("gate").hidden = true;
    byId("counter").hidden = false;
    byId("refresh").hidden = false;
    drawNumber(total);
    byId("today").textContent = pretty(today);
    byId("month").textContent = pretty(month);
    byId("remaining").textContent = pretty(goal - total) + " to go";
    byId("goal").textContent = "Goal " + pretty(goal);
    byId("progress").style.width = (100 * total / goal) + "%";
    state("live", "Live");
    lastSuccess = Date.now();
  }

  async function sync() {
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    const token = getSession();
    if (!token) { showGate("login"); return; }
    if (renderedFor && token !== renderedFor) showGate("wait");
    if (document.hidden) return;
    const current = new AbortController();
    request = current;
    const deadline = setTimeout(() => current.abort(), 12000);
    let retry = true;
    try {
      const response = await fetch("/counter", {
        method: "POST", cache: "no-store", credentials: "same-origin", redirect: "error",
        headers: { "x-dashboard-session": token }, signal: current.signal
      });
      if (current !== request || token !== getSession()) return;
      if (response.status === 401 || response.status === 403) {
        showGate("login");
        retry = false;
        return;
      }
      if (!response.ok) throw new Error("Update unavailable");
      const snapshot = await response.json();
      if (current !== request || token !== getSession()) return;
      render(snapshot);
      renderedFor = token;
    } catch {
      if (current !== request) return;
      if (!lastSuccess || Date.now() - lastSuccess >= 60000) showGate("offline");
      else state("offline", "Reconnecting");
    } finally {
      clearTimeout(deadline);
      if (current === request) {
        request = undefined;
        if (retry && !document.hidden) timer = setTimeout(sync, 20000);
      }
    }
  }

  let lock;
  let fade;
  function showButtons() {
    document.body.classList.remove("quiet");
    clearTimeout(fade);
    if (document.fullscreenElement) {
      fade = setTimeout(() => document.body.classList.add("quiet"), 3500);
    }
  }

  async function keepAwake() {
    try {
      if (document.fullscreenElement && !document.hidden && navigator.wakeLock) {
        if (!lock || lock.released) lock = await navigator.wakeLock.request("screen");
      } else if (lock) {
        await lock.release();
        lock = undefined;
      }
    } catch { /* The device may not allow wake locks. */ }
  }

  function fullScreenState() {
    const full = Boolean(document.fullscreenElement);
    const label = full ? "Exit full screen" : "Full screen";
    expand.title = label + " (F)";
    expand.setAttribute("aria-label", label);
    expand.querySelector("path").setAttribute("d", full
      ? "M9 4v5H4M15 4v5h5M4 15h5v5M20 15h-5v5"
      : "M9 4H4v5M15 4h5v5M4 15v5h5M15 20h5v-5");
    expand.blur();
    showButtons();
    keepAwake();
  }

  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { fullScreenState(); }
  };
  byId("about").onclick = () => details.showModal();
  byId("refresh").onclick = () => { details.close(); sync(); };
  byId("retry").onclick = sync;
  document.addEventListener("fullscreenchange", fullScreenState);
  document.addEventListener("pointermove", showButtons);
  document.addEventListener("pointerdown", showButtons);
  document.addEventListener("keydown", e => {
    showButtons();
    if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat && !details.open &&
        e.key.toLowerCase() === "f" && !expand.hidden) expand.click();
  });
  window.addEventListener("resize", () => {
    if (previous !== null) {
      const n = previous;
      previous = null;
      drawNumber(n);
    }
  });
  window.addEventListener("storage", e => {
    if (e.key === sessionKey || e.key === null) sync();
  });
  window.addEventListener("online", sync);
  window.addEventListener("offline", () => { if (previous !== null) state("offline", "Reconnecting"); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimeout(timer);
      request?.abort();
      request = undefined;
      showGate("wait");
    } else sync();
    keepAwake();
  });
  window.addEventListener("pageshow", e => { if (e.persisted) sync(); });
  window.addEventListener("pagehide", () => {
    clearTimeout(timer);
    request?.abort();
    request = undefined;
    showGate("wait");
  });
  sync();
})();
