const invite = new URLSearchParams(location.hash.slice(1)).get("invite") || "";
const submissionUrl = new URL(document.querySelector('meta[name="shirt-test-proxy"]') ? "submit" : "/api/shirt-customisation", document.baseURI);
const characterPicker = document.querySelector("#character");
const host = document.querySelector("#designer");
const button = document.querySelector("#submit-design");
const result = document.querySelector("#result");
const hasInvite = /^[a-f0-9]{64}$/.test(invite);
const submissionIds = new WeakMap();
let editor;
let lockedCharacter = false;

function mountEditor() {
  const character = characterPicker.value;
  editor = document.createElement("meaningful-tee-customizer");
  Object.assign(editor.dataset, {
    externalTotal: "",
    productId: "shirt-test",
    character,
    previewShirt: "yes",
    basePrice: "13500",
    shirtVariantId: "50099395887175",
    shirtPrice: "4400",
    front: `assets/${character}-front.jpg`,
    side: `assets/${character}-side.jpg`,
    back: `assets/${character}-back.jpg`,
    logo: "assets/meaningful-plushies-logo.webp",
    styles: "assets/tee-customizer.css",
  });
  host.replaceChildren(editor);
}

async function uploadImage(sheet) {
  const image = await createImageBitmap(sheet);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(image, 0, 0);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("The artwork could not be prepared."));
    }, "image/jpeg", .94));
  } finally {
    image.close();
  }
}

async function initialise() {
  if (!hasInvite) {
    result.textContent = "Open the customiser link shared by Meaningful Plushies to submit a design.";
    return;
  }
  try {
    const url = new URL(submissionUrl);
    url.search = "action=link";
    const response = await fetch(url, { headers: { "x-shirt-invite": invite } });
    const link = await response.json();
    if (!response.ok) throw new Error(link.error || "This link could not be opened.");
    if (link.character) {
      characterPicker.value = link.character;
      characterPicker.disabled = true;
      lockedCharacter = true;
    }
    if (link.reference) document.querySelector("#link-reference").textContent = `Reference: ${link.reference}`;
    mountEditor();
    button.disabled = false;
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : "This link could not be opened.";
  }
}
void initialise();
characterPicker.addEventListener("change", () => { mountEditor(); result.textContent = ""; });

button.addEventListener("click", async () => {
  const draft = editor.getPrintDraft?.();
  if (!draft) {
    result.textContent = "The shirt editor is still loading. Try again in a moment.";
    return;
  }
  const validation = window.MPCustomisationCart.shirtValidationMessage(draft);
  if (validation) { result.textContent = validation; return; }
  const id = submissionIds.get(draft) || crypto.randomUUID();
  submissionIds.set(draft, id);
  button.disabled = true;
  characterPicker.disabled = true;
  result.textContent = "Preparing your design…";
  try {
    const params = new URLSearchParams({ action: "submit", id, character: characterPicker.value });
    const jpeg = await uploadImage(await editor.createPrintSheet(draft, ""));
    submissionUrl.search = params.toString();
    const response = await fetch(submissionUrl, {
      method: "POST", headers: { "x-shirt-invite": invite }, body: jpeg,
    });
    const output = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(output.error || "The design could not be submitted. Try again.");
    result.textContent = `Design sent. Your reference is ${output.reference}.`;
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : "The design could not be submitted. Try again.";
  } finally {
    button.disabled = false;
    characterPicker.disabled = lockedCharacter;
  }
});
