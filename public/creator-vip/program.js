const malay = document.documentElement.lang === "ms";
const localized = (english, bahasaMelayu) => malay ? bahasaMelayu : english;

const creatorApplication = document.querySelector("#creator-application");
const inviteForm = document.querySelector("#creator-invite-form");
const creatorForm = document.querySelector("#creator-signup-form");
const creatorPhone = creatorForm.elements.phone;
const creatorVideo = creatorApplication.querySelector("video");
const creatorConfirmation = creatorApplication.querySelector(".creator-application__confirmation");
const shirtStep = document.querySelector("#creator-shirt-step");
const shirtEditor = shirtStep.querySelector("meaningful-tee-customizer");
const speakerStep = document.querySelector("#creator-speaker-step");
const saveShirt = document.querySelector("#creator-save-shirt");
const claimStatus = document.querySelector("#creator-claim-status");
let signupSession;
let verifiedInvite = "";
let registration;
let savedShirt;
let claiming = false;
let pageScroll;
let editorScroll;

function lockPageScroll() {
  if (pageScroll) return;
  const body = document.body;
  const properties = ["position", "top", "left", "width", "overflow", "paddingRight"];
  pageScroll = { x: window.scrollX, y: window.scrollY, styles: Object.fromEntries(properties.map(key => [key, body.style[key]])) };
  const gutter = window.innerWidth - document.documentElement.clientWidth;
  body.style.position = "fixed";
  body.style.top = `-${pageScroll.y}px`;
  body.style.left = `-${pageScroll.x}px`;
  body.style.width = "100%";
  body.style.overflow = "hidden";
  if (gutter > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight) + gutter}px`;
}

function unlockPageScroll() {
  if (!pageScroll) return;
  const saved = pageScroll;
  pageScroll = undefined;
  Object.assign(document.body.style, saved.styles);
  window.scrollTo({ left: saved.x, top: saved.y, behavior: "instant" });
}

function syncEditorScroll() {
  const editing = Boolean(shirtEditor.shadowRoot?.querySelector("dialog[open]"));
  if (editing && !editorScroll) {
    editorScroll = { top: creatorApplication.scrollTop, overflow: creatorApplication.style.overflow };
    creatorApplication.style.overflow = "hidden";
  } else if (!editing && editorScroll) {
    creatorApplication.style.overflow = editorScroll.overflow;
    creatorApplication.scrollTop = editorScroll.top;
    editorScroll = undefined;
  }
}

customElements.whenDefined("meaningful-tee-customizer").then(() => {
  if (!shirtEditor.shadowRoot) return;
  new MutationObserver(syncEditorScroll).observe(shirtEditor.shadowRoot, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
  syncEditorScroll();
});

function showClaimError(message = "") {
  claimStatus.textContent = message;
  claimStatus.hidden = !message;
}

function showDesignStep() {
  speakerStep.hidden = true;
  shirtStep.hidden = false;
  showClaimError();
  creatorApplication.scrollTop = 0;
  creatorConfirmation.setAttribute("aria-labelledby", "creator-discount-heading");
  document.querySelector("#creator-discount-heading").focus();
}

document.querySelector("#creator-edit-shirt").addEventListener("click", showDesignStep);

saveShirt.addEventListener("click", async () => {
  const draft = shirtEditor.getPrintDraft?.();
  showClaimError();
  const cart = window.MPCustomisationCart;
  if (!draft || !cart) {
    showClaimError(localized("The shirt editor is still loading. Try again.", "Penyesuai baju masih dimuatkan. Cuba lagi."));
    return;
  }
  const message = cart.shirtValidationMessage(draft);
  if (message) { showClaimError(message); return; }
  saveShirt.disabled = true;
  shirtEditor.inert = true;
  try {
    const sheet = await shirtEditor.createPrintSheet(draft, "");
    const pdf = await shirtEditor.createPrintPdf(sheet);
    const nextShirt = { draft, printFile: new File([pdf], "billy-shirt-print.pdf", { type: "application/pdf" }) };
    await cart.saveCreatorShirt(draft.designId, nextShirt);
    const response = await fetch(new URL("?action=save-shirt", location.href), {
      method: "POST", headers: { "Content-Type": "image/png", "x-shirt-creator-invite": verifiedInvite }, body: sheet,
    });
    const queued = await response.json();
    if (!response.ok || !queued.reference) throw new Error(queued.error || "The print queue did not confirm your design.");
    nextShirt.printReference = queued.reference;
    savedShirt = nextShirt;
    shirtStep.hidden = true;
    speakerStep.hidden = false;
    creatorApplication.scrollTop = 0;
    creatorConfirmation.setAttribute("aria-labelledby", "creator-speaker-heading");
    document.querySelector("#creator-speaker-heading").focus();
  } catch (error) {
    showClaimError(error instanceof Error ? error.message : localized("Your shirt could not be saved. Try again.", "Baju anda tidak dapat disimpan. Cuba lagi."));
  } finally {
    saveShirt.disabled = false;
    shirtEditor.inert = false;
  }
});

speakerStep.addEventListener("submit", async event => {
  event.preventDefault();
  if (claiming || !savedShirt || !registration) return;
  const duration = speakerStep.elements.duration.value;
  if (!/^(5|10|20)$/.test(duration)) return;
  const product = "build-your-meaningful-plushie-wa-b-" + duration + "s";
  const button = speakerStep.querySelector("[type=submit]");
  const { signal } = signupSession;
  claiming = true;
  speakerStep.inert = true;
  showClaimError();
  try {
    const result = registration.claimToken ? await submitSignupStep(speakerStep, "?action=claim", {
      invite: verifiedInvite, claimToken: registration.claimToken, product, shirt: true,
    }) : registration;
    if (!result || signal.aborted) return;
    button.disabled = true;
    if (!result.shirtDiscount) throw new Error(localized("The free shirt discount could not be prepared. Please try again.", "Diskaun baju percuma belum dapat disediakan. Sila cuba lagi."));
    const discounts = [result.discount, result.shirtDiscount, result.shippingDiscount].filter(Boolean);
    const cart = window.MPCustomisationCart;
    const base = malay ? "/ms" : "/";
    await cart.saveCreatorShirt(savedShirt.draft.designId, { ...savedShirt, duration, discounts });
    await cart.applyCreatorDiscounts(discounts, window.fetch.bind(window), base);
    if (signal.aborted) return;
    const destination = new URL(base.replace(/\/$/, "") + "/products/" + product, location.origin);
    destination.searchParams.set("mp_creator_shirt", savedShirt.draft.designId);
    location.assign(destination.href);
  } catch (error) {
    showClaimError(error instanceof Error ? error.message : signupErrors.unavailable);
  } finally {
    button.disabled = false;
    speakerStep.inert = false;
    claiming = false;
  }
});
const signupErrors = {
  invalid_invite: localized("That invitation code is invalid. Check the code we sent you.", "Kod jemputan tidak sah. Semak kod yang kami hantar."),
  used_invite: localized("Your product discount has already been redeemed on an order.", "Diskaun produk anda telah ditebus dalam pesanan."),
  duplicate_creator: localized("That TikTok username or phone number is already registered.", "Nama pengguna TikTok atau nombor telefon itu telah didaftarkan."),
  invalid_details: localized("Check your details and tick the marketing consent box.", "Semak maklumat anda dan tandakan kotak kebenaran pemasaran."),
  unavailable: localized("Could not complete this step. Please try again.", "Langkah ini tidak dapat diselesaikan. Sila cuba lagi."),
  claim_in_progress: localized("Your discount is being updated. Wait a moment, then choose your speaker again.", "Diskaun anda sedang dikemas kini. Tunggu sebentar, kemudian pilih pembesar suara sekali lagi."),
};

function showSignupError(form, message) {
  const feedback = form.querySelector('[role="alert"]') || claimStatus;
  feedback.textContent = message;
  feedback.hidden = !message;
}

async function submitSignupStep(form, path, data) {
  const { signal } = signupSession;
  const button = form.querySelector('button[type="submit"]');
  showSignupError(form, "");
  button.disabled = true;
  try {
    const response = await fetch(new URL(path, location.href), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal });
    const result = await response.json();
    if (signal.aborted) return false;
    if (response.ok) return result;
    showSignupError(form, signupErrors[result.error] || signupErrors.unavailable);
  } catch {
    if (!signal.aborted) showSignupError(form, signupErrors.unavailable);
  } finally {
    if (!signal.aborted) button.disabled = false;
  }
  return false;
}

document.querySelector("#creator-customise").addEventListener("click", () => {
  signupSession?.abort();
  signupSession = new AbortController();
  lockPageScroll();
  if (!creatorConfirmation.hidden) {
    creatorApplication.showModal();
    creatorApplication.scrollTop = 0;
    document.querySelector("#creator-discount-heading").focus();
    return;
  }

  verifiedInvite = "";
  for (const form of [inviteForm, creatorForm]) {
    form.reset();
    form.querySelector('button[type="submit"]').disabled = false;
    showSignupError(form, "");
  }
  creatorPhone.setCustomValidity("");
  creatorForm.elements.tiktok.value = "";
  inviteForm.hidden = false;
  creatorForm.hidden = true;
  creatorApplication.showModal();
  creatorApplication.scrollTop = 0;
});

creatorApplication.querySelectorAll("[data-close-creator-application]").forEach(button => {
  button.addEventListener("click", () => creatorApplication.close());
});
creatorApplication.addEventListener("close", () => {
  if (!creatorApplication.open) {
    unlockPageScroll();
    signupSession?.abort();
    creatorVideo.pause();
  }
});
creatorPhone.addEventListener("input", () => creatorPhone.setCustomValidity(""));

function showCreatorConfirmation(result) {
  const reservedDuration = result.selectedProduct?.match(/^build-your-meaningful-plushie-wa-b-(5|10|20)s$/)?.[1];
  if (result.selectedProduct && !reservedDuration) {
    showSignupError(creatorForm.hidden ? inviteForm : creatorForm, localized(
      "This invitation is already reserved for another plushie. Contact Meaningful Plushies to switch to Billy.",
      "Jemputan ini sudah ditempah untuk plushie lain. Hubungi Meaningful Plushies untuk bertukar kepada Billy.",
    ));
    return;
  }
  registration = result;
  creatorVideo.pause();
  inviteForm.hidden = true;
  creatorForm.hidden = true;
  creatorConfirmation.hidden = false;
  for (const radio of speakerStep.elements.duration) {
    radio.disabled = false;
    radio.checked = radio.value === reservedDuration;
  }
  showDesignStep();
}
inviteForm.addEventListener("submit", async event => {
  event.preventDefault();
  const invite = inviteForm.elements.invite.value;
  const result = await submitSignupStep(inviteForm, "?action=check", { invite });
  if (!result) return;
  verifiedInvite = invite;
  creatorForm.elements.tiktok.value = result.username;
  creatorForm.elements.name.value = result.name || "";
  creatorForm.elements.phone.value = result.phone || "";
  creatorForm.elements.marketing_consent.checked = result.consent === true;
  if (result.discount) {
    showCreatorConfirmation(result);
    return;
  }
  inviteForm.hidden = true;
  creatorForm.hidden = false;
  creatorForm.elements.name.focus();
});

creatorForm.addEventListener("submit", async event => {
  event.preventDefault();
  const phone = creatorPhone.value.trim();
  const digits = phone.replace(/\D/g, "").length;
  if (!/^\+?[\d\s().-]+$/.test(phone) || digits < 7 || digits > 15) {
    creatorPhone.setCustomValidity(localized("Enter a phone number with 7 to 15 digits.", "Masukkan nombor telefon dengan 7 hingga 15 digit."));
    creatorPhone.reportValidity();
    return;
  }

  const result = await submitSignupStep(creatorForm, "?action=register", {
    invite: verifiedInvite,
    name: creatorForm.elements.name.value,
    phone,
    consent: creatorForm.elements.marketing_consent.checked,
  });
  if (!result) return;
  showCreatorConfirmation(result);
});
