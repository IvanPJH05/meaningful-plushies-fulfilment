const find = (id) => document.getElementById(id);
const form = find("customisation");
const fields = form.querySelector("fieldset");
const variant = find("variant");
const pageOptions = new URLSearchParams(location.search);
const requestedDuration = pageOptions.get("seconds");
const requestedOption = [...variant.options].find(option => option.dataset.seconds === requestedDuration);
if (requestedOption) variant.value = requestedOption.value;
const customiseNow = find("customise-now");
const vip = find("billy-vip");
const inviteForm = find("vip-invite-form");
const detailsForm = find("vip-details-form");
const vipStatus = find("vip-status");
const summaryVideo = find("summary-video");
const tutorial = find("tutorial");
const tutorialVideo = find("tutorial-video");
const tutorialPlatforms = [...tutorial.querySelectorAll("[data-tutorial-video]")];
const record = find("record");
const selectRecord = find("select-record");
const selectUpload = find("select-upload");
const fileInput = find("voice-file");
const playback = find("playback");
const remove = find("remove-voice");
const timer = find("timer");
const voiceStatus = find("voice-status");
const orderStatus = find("order-status");
const cart = window.MPCustomisationCart;
const editor = document.createElement("meaningful-tee-customizer");
const shirtAssets = "../shirt-test/assets/";
const selected = () => variant.selectedOptions[0];
const seconds = () => Number(selected().dataset.seconds);
const money = (cents) => `RM${(cents / 100).toLocaleString("en-MY", { maximumFractionDigits: 2 })}`;
const maxVoiceBytes = 12 * 1024 * 1024;
const voiceTypes = ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/webm"];
let voice;
let voiceUrl;
let capture;
let checkingVoice = false;
let saving = false;
let purchase;
let checkingInvite = false;
let verifiedInvite = "";

function syncSummaryVideo() {
  if (summaryVideo.src !== selected().dataset.video) summaryVideo.src = selected().dataset.video;
}

syncSummaryVideo();
variant.addEventListener("change", syncSummaryVideo);

const selectVoiceSource = recording => {
  selectRecord.setAttribute("aria-pressed", String(recording));
  selectUpload.setAttribute("aria-pressed", String(!recording));
  record.hidden = !recording;
  find("upload-control").hidden = recording;
};
selectRecord.addEventListener("click", () => selectVoiceSource(true));
selectUpload.addEventListener("click", () => selectVoiceSource(false));

find("open-tutorial").addEventListener("click", () => {
  const platform = tutorialPlatforms.find(button => button.getAttribute("aria-pressed") === "true");
  if (!tutorialVideo.getAttribute("src")) tutorialVideo.src = platform.dataset.tutorialVideo;
  tutorial.showModal();
});
tutorial.addEventListener("close", () => tutorialVideo.pause());
tutorialPlatforms.forEach(button => button.addEventListener("click", () => {
  if (button.getAttribute("aria-pressed") === "true") return;
  tutorialPlatforms.forEach(platform => platform.setAttribute("aria-pressed", String(platform === button)));
  tutorialVideo.src = button.dataset.tutorialVideo;
}));

const deliveryDate = new Intl.DateTimeFormat("en-MY", { month: "short", day: "numeric", timeZone: "Asia/Kuala_Lumpur" });
const now = Date.now();
const dateAfter = days => deliveryDate.format(now + Number(days) * 86_400_000);
document.querySelectorAll("time[data-date-from]").forEach(time => {
  const { dateFrom, dateTo } = time.dataset;
  time.textContent = dateTo ? `${dateAfter(dateFrom)} – ${dateAfter(dateTo)}` : dateAfter(dateFrom);
});

Object.assign(editor.dataset, {
  externalTotal: "",
  productId: "meaningful-plushie",
  character: "dinosaur",
  previewShirt: pageOptions.get("shirt") === "no" ? "no" : "yes",
  basePrice: selected().dataset.price,
  variantPrices: JSON.stringify(Object.fromEntries([...variant.options].map(option => [option.value, Number(option.dataset.price)]))),
  shirtVariantId: "50099395887175",
  shirtPrice: "4400",
  previewVideo: "https://cdn.shopify.com/videos/c/vp/f6f7c5c5e6ce4f1bab98acc619010720/f6f7c5c5e6ce4f1bab98acc619010720.SD-480p-1.5Mbps-95524697.mp4",
  previewPoster: "https://cdn.shopify.com/s/files/1/0634/4438/5863/files/preview_images/f6f7c5c5e6ce4f1bab98acc619010720.thumbnail.0000000000.jpg?v=1790330484",
  front: shirtAssets + "dinosaur-front.jpg",
  side: shirtAssets + "dinosaur-side.jpg",
  back: shirtAssets + "dinosaur-back.jpg",
  logo: shirtAssets + "meaningful-plushies-logo.webp",
  styles: shirtAssets + "tee-customizer.css",
});
editor.addEventListener("meaningful:order-total", updateControls);
find("designer").append(editor);

function updateControls() {
  customiseNow.disabled = saving || checkingVoice || Boolean(capture);
  record.disabled = saving || checkingVoice || capture?.starting === true ||
    typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia;
  selectRecord.disabled = selectUpload.disabled = saving || checkingVoice || Boolean(capture);
  fileInput.disabled = saving || Boolean(capture);
}

function setVoice(file, duration = 0) {
  if (voiceUrl) URL.revokeObjectURL(voiceUrl);
  voice = file ? { file, duration } : undefined;
  voiceUrl = file ? URL.createObjectURL(file) : undefined;
  if (voiceUrl) playback.src = voiceUrl;
  else playback.removeAttribute("src");
  playback.hidden = remove.hidden = !file;
}

function audioDuration(file) {
  return new Promise((resolve, reject) => {
    const probe = document.createElement("audio");
    const url = URL.createObjectURL(file);
    const stop = (error) => {
      clearTimeout(deadline);
      URL.revokeObjectURL(url);
      if (error || !Number.isFinite(probe.duration) || probe.duration <= 0) {
        reject(new Error("We couldn’t read the length of this audio file. Try MP3 or M4A."));
      } else resolve(probe.duration);
    };
    const deadline = setTimeout(() => stop(true), 8000);
    probe.onloadedmetadata = () => stop(false);
    probe.onerror = () => stop(true);
    probe.src = url;
  });
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  fileInput.value = "";
  if (!file) return;
  if (!file.size || file.size > maxVoiceBytes) {
    voiceStatus.textContent = "Choose an audio file under 12 MB.";
    return;
  }
  checkingVoice = true;
  updateControls();
  try {
    const duration = await audioDuration(file);
    if (duration > seconds() + .15) throw new Error(`Choose a recording up to ${seconds()} seconds or select a longer option.`);
    setVoice(file, duration);
    voiceStatus.textContent = "Audio ready. Listen before adding Billy to your cart.";
  } catch (error) {
    voiceStatus.textContent = error.message;
  } finally {
    checkingVoice = false;
    updateControls();
  }
});

remove.addEventListener("click", () => {
  setVoice();
  voiceStatus.textContent = "Record here or upload an audio file.";
});

function endCapture() {
  if (capture?.recorder?.state === "recording") {
    capture.duration = Math.min((performance.now() - capture.started) / 1000, capture.limit);
    capture.recorder.stop();
  }
}

record.addEventListener("click", async () => {
  if (capture) { endCapture(); return; }
  capture = { starting: true, limit: seconds() };
  updateControls();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const type = voiceTypes.find(value => MediaRecorder.isTypeSupported(value));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
    const chunks = [];
    const take = capture;
    function cleanUp() {
      clearInterval(take.ticker);
      clearTimeout(take.timeout);
      stream.getTracks().forEach(track => track.stop());
      if (capture === take) capture = undefined;
      record.textContent = "Record voice";
      timer.value = "";
      variant.disabled = false;
      updateControls();
    }
    recorder.addEventListener("dataavailable", event => { if (event.data.size) chunks.push(event.data); });
    recorder.addEventListener("stop", () => {
      const mime = recorder.mimeType || chunks[0]?.type || "audio/webm";
      const extension = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
      const file = new File(chunks, `billy-voice.${extension}`, { type: mime });
      if (file.size && take.duration > 0) setVoice(file, take.duration);
      voiceStatus.textContent = file.size && take.duration > 0 ? "Recording ready to play." : "No audio was captured. Record again or upload a file.";
      cleanUp();
    }, { once: true });
    recorder.addEventListener("error", () => {
      voiceStatus.textContent = "Recording stopped. Please try again or upload an audio file.";
      cleanUp();
    }, { once: true });
    recorder.start();
    Object.assign(take, { recorder, starting: false, started: performance.now() });
    variant.disabled = true;
    record.textContent = "Stop recording";
    voiceStatus.textContent = "Recording…";
    timer.value = `0 / ${take.limit}s`;
    take.ticker = setInterval(() => { timer.value = `${Math.min(take.limit, Math.floor((performance.now() - take.started) / 1000))} / ${take.limit}s`; }, 150);
    take.timeout = setTimeout(endCapture, take.limit * 1000);
    updateControls();
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    capture = undefined;
    voiceStatus.textContent = "Microphone unavailable. Allow microphone access or upload an audio file.";
    updateControls();
  }
});

variant.addEventListener("change", () => {
  if (voice?.duration > seconds() + .15) {
    voiceStatus.textContent = `Your recording is too long for the ${seconds()}-second option.`;
  } else if (voice) {
    voiceStatus.textContent = "Audio ready. Listen before adding Billy to your cart.";
  }
});

async function post(path, data) {
  const response = await fetch(new URL(path, document.baseURI), {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "We couldn’t save your customisation. Please try again.");
  return result;
}

async function saveVoiceAndCertificate(details, file, vipDetails) {
  const prepared = await post("prepare", { form: details, fileName: file.name, contentType: file.type, size: file.size, seconds: seconds(), vip: vipDetails });
  const upload = new FormData();
  upload.append("", file);
  const storage = await fetch(prepared.upload.signedUrl, { method: "PUT", headers: { "x-upsert": "false" }, body: upload });
  if (!storage.ok) throw new Error("Couldn’t upload your audio. Please try again.");
  const saved = await post("save", { form: details, token: prepared.token, voiceStoragePath: prepared.upload.path });
  if (!saved.sessionId || saved.sessionId !== prepared.sessionId) throw new Error("Your customisation reference could not be verified.");
  return { sessionId: saved.sessionId, discounts: prepared.discounts };
}

function openVip() {
  if (saving || checkingVoice || capture || vip.open) return;
  const shirtCharge = find("vip-shirt-charge");
  shirtCharge.hidden = !(purchase?.shirt || editor.getShirtForForm(form));
  shirtCharge.textContent = `The custom shirt is ${money(Number(editor.dataset.shirtPrice))}. Your VIP product discount applies to Billy.`;
  vip.showModal();
  const signupStep = verifiedInvite ? detailsForm : inviteForm;
  signupStep.querySelector("input:enabled,button:enabled")?.focus();
}
customiseNow.addEventListener("click", openVip);
form.addEventListener("submit", event => {
  event.preventDefault();
  openVip();
});
find("close-vip").addEventListener("click", () => vip.close());
vip.addEventListener("close", () => find("vip-video").pause());
find("change-vip").addEventListener("click", () => {
  if (saving || purchase) return;
  verifiedInvite = "";
  inviteForm.hidden = false;
  detailsForm.hidden = true;
  detailsForm.reset();
  inviteForm.elements.invite.select();
});

function showVipError(step, message = "") {
  const error = step.querySelector(".vip-error");
  error.textContent = message;
  error.hidden = !message;
}

inviteForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (checkingInvite) return;
  checkingInvite = true;
  const next = inviteForm.querySelector("[type=submit]");
  next.disabled = true;
  showVipError(inviteForm);
  const invite = inviteForm.elements.invite.value.trim();
  try {
    const response = await fetch(new URL("../creators?action=check", document.baseURI), {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ invite }),
    });
    const result = await response.json();
    if (!response.ok || !result.username) {
      throw new Error(result.error === "used_invite" ? "This VIP code has already been redeemed."
        : result.error === "invalid_invite" ? "That VIP code is invalid. Check the code we sent you."
        : "We couldn't verify your VIP code. Please try again.");
    }
    verifiedInvite = invite;
    detailsForm.elements.name.value = result.name || "";
    detailsForm.elements.phone.value = result.phone || "";
    inviteForm.hidden = true;
    detailsForm.hidden = false;
    if (vip.open) detailsForm.elements.name.focus();
  } catch (error) {
    showVipError(inviteForm, error.message);
  } finally {
    checkingInvite = false;
    next.disabled = false;
  }
});

detailsForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!verifiedInvite) return;
  if (saving || checkingVoice || capture) return;
  showVipError(detailsForm);
  if (!purchase && !editor.getOrderTotal?.()) {
    vip.close();
    orderStatus.textContent = "The shirt customiser is still loading. Please try again.";
    return;
  }
  if (!purchase && !form.checkValidity()) {
    vip.close();
    orderStatus.textContent = "Complete the birth certificate before checking out.";
    form.reportValidity();
    return;
  }
  if (!purchase && (!voice || voice.duration > seconds() + .15)) {
    vip.close();
    orderStatus.textContent = `Add a voice message up to ${seconds()} seconds long.`;
    orderStatus.focus();
    return;
  }
  if (!purchase && !editor.reportShirtValidity(form)) {
    vip.close();
    editor.reportShirtValidity(form);
    return;
  }
  const entries = purchase ? [] : [...new FormData(form)];
  const shirt = purchase ? purchase.shirt : editor.getShirtForForm(form);
  const vipDetails = Object.fromEntries(new FormData(detailsForm));
  vipDetails.invite = verifiedInvite;
  vipDetails.consent = detailsForm.elements.consent.checked;
  saving = true;
  const submit = detailsForm.querySelector("[type=submit]");
  submit.disabled = true;
  find("change-vip").disabled = true;
  fields.disabled = true;
  find("designer").inert = true;
  updateControls();
  try {
    if (!purchase) {
      const details = Object.fromEntries(entries.filter(([key]) => key !== "id"));
      details.birthDate = details.birthDate.split("-").reverse().join("/");
      vipStatus.textContent = "Saving your creator details, birth certificate and voice.";
      const { sessionId, discounts } = await saveVoiceAndCertificate(details, voice.file, vipDetails);
      const item = cart.buildItem(entries, sessionId);
      if (shirt) {
        vipStatus.textContent = "Preparing your shirt artwork.";
        const sheet = await editor.createPrintSheet(shirt.draft, "");
        const pdf = await editor.createPrintPdf(sheet);
        shirt.printFile = new File([pdf], "billy-shirt-print.pdf", { type: "application/pdf" });
      }
      purchase = { item, shirt, discounts };
    }
    vipStatus.textContent = "Preparing your Shopify checkout.";
    const base = window.Shopify?.routes?.root || "/";
    await cart.ensureCheckoutReady(purchase.item, window.fetch.bind(window), base, purchase.shirt);
    const root = base.replace(/\/$/, "");
    const discounted = await fetch(`${root}/cart/update.js`, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ discount: purchase.discounts.join(",") }),
    });
    const result = await discounted.json().catch(() => ({}));
    if (!discounted.ok || !result.discount_codes?.some(code => code.applicable && code.code.toUpperCase() === purchase.discounts[0].toUpperCase())) {
      throw new Error("Shopify could not apply your VIP discount. Please try again before checking out.");
    }
    window.location.assign(`${root}/checkout`);
  } catch (error) {
    vipStatus.textContent = "";
    showVipError(detailsForm, error.message);
    saving = false;
    submit.disabled = false;
    find("change-vip").disabled = Boolean(purchase);
    fields.disabled = Boolean(purchase);
    find("designer").inert = Boolean(purchase);
    updateControls();
  }
});

updateControls();
