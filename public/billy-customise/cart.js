(function (root) {
  "use strict";
  const sessionPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const billyVariants = { 5: 42535942094919, 10: 42535929217095, 20: 42535982628935 };
  const billyShirtVariant = 50099395887175;

  function sameTextProperty(saved, expected) {
    // Multipart form uploads and Shopify use CRLF for line breaks. The editor
    // uses LF; compare equivalent text without ignoring any other changes.
    return typeof saved === "string" && saved.replace(/\r\n?/g, "\n") === expected.replace(/\r\n?/g, "\n");
  }

  function creatorShirtStorage(mode, action) {
    return new Promise((resolve, reject) => {
      const open = root.indexedDB.open("mp-creator-shirt", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("designs");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        try {
          const tx = db.transaction("designs", mode);
          tx.onabort = () => { db.close(); reject(tx.error || new Error("Your shirt could not be saved on this browser. Please try again.")); };
          const request = action(tx.objectStore("designs"));
          tx.oncomplete = () => { db.close(); resolve(request.result); };
        } catch (error) {
          db.close();
          reject(error);
        }
      };
    });
  }

  async function storeBinary(blob) {
    if (!blob) return blob;
    // iOS in-app browsers can reject Blob/File values in IndexedDB. Store only
    // their original bytes and metadata, then recreate in-memory files on read.
    return {
      bytes: await blob.arrayBuffer(), type: blob.type,
      ...(typeof blob.name === "string" ? { name: blob.name, lastModified: blob.lastModified } : {}),
    };
  }

  function restoreBinary(stored) {
    if (!stored) return stored;
    if (!(stored.bytes instanceof ArrayBuffer)) throw new Error("Your saved shirt file could not be read. Return to the creator popup and save the shirt again.");
    return typeof stored.name === "string"
      ? new root.File([stored.bytes], stored.name, { type: stored.type, lastModified: stored.lastModified })
      : new root.Blob([stored.bytes], { type: stored.type });
  }

  async function saveCreatorShirt(id, data) {
    const [photo, printFile] = await Promise.all([storeBinary(data.draft?.front?.png), storeBinary(data.printFile)]);
    const stored = {
      ...data, storageVersion: 2, printFile,
      draft: { ...data.draft, front: data.draft.front ? { ...data.draft.front, png: photo } : data.draft.front },
    };
    return creatorShirtStorage("readwrite", store => store.put(stored, id));
  }

  async function loadCreatorShirt(id) {
    const stored = await creatorShirtStorage("readonly", store => store.get(id));
    if (!stored || stored.storageVersion !== 2) return stored; // Existing working browser records remain readable.
    return {
      ...stored, printFile: restoreBinary(stored.printFile),
      draft: { ...stored.draft, front: stored.draft.front ? { ...stored.draft.front, png: restoreBinary(stored.draft.front.png) } : stored.draft.front },
    };
  }

  async function applyCreatorDiscounts(discounts, fetcher, base, verify = false) {
    const response = await fetcher(`${base.replace(/\/$/, "")}/cart/update.js`, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ discount: discounts.join(",") }),
    });
    if (!response.ok) throw new Error("Your VIP discount could not be applied. Please try again.");
    if (verify) {
      const cart = await response.json();
      const productDiscounts = discounts.filter(code => !/^VIP-SHIP-/i.test(code));
      if (!productDiscounts.every(expected => cart.discount_codes?.some(code => code.applicable && code.code.toUpperCase() === expected.toUpperCase()))) {
        throw new Error("Shopify could not verify your VIP discounts. Please try again before checking out.");
      }
    }
  }
  function buildItem(entries, sessionId) {
    if (sessionId !== undefined && !sessionPattern.test(sessionId)) throw new Error("Your customisation reference is missing. Please try again.");
    const values = new Map(entries);
    const id = Number(values.get("id"));
    const quantity = Number(values.get("quantity") || 1);
    if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new Error("Please choose a valid product and quantity.");
    }
    const properties = {};
    for (const [key, value] of entries) {
      const match = /^properties\[([^\]]+)\]$/.exec(key);
      if (match && typeof value === "string") Object.defineProperty(properties, match[1], { value, enumerable: true, configurable: true, writable: true });
    }
    if (sessionId) properties.customisation_session_id = sessionId;
    const item = { id, quantity, properties };
    if (values.get("selling_plan")) item.selling_plan = String(values.get("selling_plan"));
    return item;
  }
  function controls(form) {
    const buttons = [...form.querySelectorAll("button, input[type='submit']")].filter((button) =>
      (button.form || button.closest("form")) === form && (button.type === "submit" || button.name === "add" || button.closest(".shopify-payment-button")));
    return [...new Set([...buttons, ...form.querySelectorAll("shopify-accelerated-checkout, shopify-buy-it-now-button")])];
  }
  function controlForEvent(event, form) {
    // Wallet buttons live in a shadow root: event.target can be the host rather
    // than a button. The composed path and host list cover both representations.
    const path = typeof event.composedPath === "function" ? event.composedPath() : [event.target];
    return controls(form).find((control) => path.some((target) => target === control || (target && target.nodeType === 1 && control.contains(target)))) || null;
  }
  function isCheckoutControl(control) {
    return Boolean(control?.matches("shopify-accelerated-checkout, shopify-buy-it-now-button")
      || control?.closest(".shopify-payment-button") || /buy\s*(it\s*)?now|beli\s*sekarang/i.test(control?.textContent || ""));
  }
  async function ensureItem(item, fetcher, base = "/") {
    const endpoint = (path) => `${base.replace(/\/$/, "")}/${path}`;
    const read = async (path, options) => {
      const response = await fetcher(endpoint(path), { credentials: "same-origin", ...options });
      const body = await response.json();
      if (!response.ok) throw new Error(body.description || body.message || "Could not add your customised product. Please try again.");
      return body;
    };
    const cart = await read("cart.js");
    const existing = (cart.items || []).find((line) => String(line.variant_id || line.id) === String(item.id)
      && line.properties?.customisation_session_id === item.properties.customisation_session_id);
    if (existing) {
      if (existing.quantity !== item.quantity || !Object.entries(item.properties).every(([key, value]) => sameTextProperty(existing.properties?.[key], value))) {
        throw new Error("This customisation is already in your cart with different details. Please remove that cart item before adding the updated version.");
      }
      return existing; // A retry after a lost response must not add a second item.
    }
    const result = await read("cart/add.js", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ items: [item] }) });
    const saved = (result.items || [result]).find((line) => String(line.variant_id || line.id) === String(item.id)
      && line.properties?.customisation_session_id === item.properties.customisation_session_id);
    if (!saved || !Object.entries(item.properties).every(([key, value]) => sameTextProperty(saved.properties?.[key], value))) {
      throw new Error("Shopify did not retain your customisation. Checkout has been stopped; please try again.");
    }
    return saved;
  }
  function shirtValidationMessage(draft) {
    const hasPhoto = Boolean(draft.front?.png?.size);
    if (draft.backStyle && draft.backStyle !== "property") {
      if (!hasPhoto) return "Choose and crop a shirt photo.";
      if (!draft.backMessage?.trim()) return "Enter a message for the back of the shirt.";
      return "";
    }
    const hasName = Boolean(draft.plushieName?.trim());
    if (!hasPhoto && !hasName) return "Choose and crop a shirt photo, and enter the plushie name.";
    if (!hasPhoto) return "Choose and crop a shirt photo.";
    if (!hasName) return "Enter the plushie name.";
    if (draft.establishedYear !== undefined && !/^[1-9]\d{3}$/.test(draft.establishedYear)) {
      return "Enter a four-digit year.";
    }
    return "";
  }
  function reportShirtValidity(form) {
    return [...root.document.querySelectorAll("meaningful-tee-customizer")]
      .every(block => block.reportShirtValidity?.(form) !== false);
  }
  function shirtLines(item, { variantId, draft, printFile, printReference }) {
    const message = shirtValidationMessage(draft);
    if (message) throw new Error(message);
    const reference = draft.designId;
    item.properties._mp_shirt_design = reference;
    const properties = { _mp_shirt_design: reference, _mp_shirt_layout: draft.layout };
    if (item.properties.customisation_session_id) properties.customisation_session_id = item.properties.customisation_session_id;
    if (draft.plushieName) properties["Plushie name"] = draft.plushieName;
    if (draft.establishedYear) properties["Established year"] = draft.establishedYear;
    if (draft.backStyle) properties["_mp_shirt_back_style"] = draft.backStyle;
    if (draft.backMessage) properties["Back message"] = draft.backMessage;
    if (draft.backStyle === "custom" && Number.isFinite(draft.customBackSize)) {
      properties["Back text size"] = `${draft.customBackSize} mm`;
    }
    if (draft.front) properties["Shirt photo"] = draft.front.png;
    if (printFile) {
      properties._mp_billy_shirt = "yes";
      properties["Shirt print PDF"] = printFile;
    }
    if (printReference) properties["Shirt print reference"] = printReference;
    return [item, { id: variantId, quantity: item.quantity, properties }];
  }
  function findShirtLines(cart, items) {
    return items.map(item => (cart.items || []).find(line =>
      Number(line.variant_id || line.id) === item.id
      && line.properties?._mp_shirt_design === item.properties._mp_shirt_design
      && (!item.properties.customisation_session_id || line.properties?.customisation_session_id === item.properties.customisation_session_id)));
  }
  function verifyShirtLines(lines, items) {
    const retained = items.every((item, index) => {
      const line = lines[index];
      return line?.quantity === item.quantity && Object.entries(item.properties).every(([key, value]) => {
        const saved = line.properties?.[key];
        if (typeof value === "string") return sameTextProperty(saved, value);
        try {
          const url = new URL(saved);
          return url.protocol === "https:" && url.pathname.includes("/uploads/");
        } catch { return false; }
      });
    });
    if (!retained) throw new Error("Shopify could not verify the plushie and shirt together. Review your cart before trying again.");
  }
  async function ensureShirtItems(items, fetcher, base = "/") {
    const endpoint = (path) => `${base.replace(/\/$/, "")}/${path}`;
    const read = async (path, options) => {
      const response = await fetcher(endpoint(path), { credentials: "same-origin", cache: "no-store", ...options });
      const result = await response.json();
      if (!response.ok) throw new Error(result.description || result.message || "Could not add your custom shirt. Please try again.");
      return result;
    };
    const existing = findShirtLines(await read("cart.js"), items);
    if (existing.some(Boolean)) {
      verifyShirtLines(existing, items);
      return existing[0];
    }

    const body = new FormData();
    items.forEach((item, index) => {
      const prefix = `items[${index}]`;
      body.append(`${prefix}[id]`, item.id);
      body.append(`${prefix}[quantity]`, item.quantity);
      if (item.selling_plan) body.append(`${prefix}[selling_plan]`, item.selling_plan);
      for (const [key, value] of Object.entries(item.properties)) {
        const field = `${prefix}[properties][${key}]`;
        if (typeof value === "string") body.append(field, value);
        else {
          const extension = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png", "application/pdf": "pdf" }[value.type] || "png";
          body.append(field, value, value.name || `custom-shirt-photo.${extension}`);
        }
      }
    });
    await read("cart/add.js", { method: "POST", headers: { Accept: "application/json" }, body });
    const lines = findShirtLines(await read("cart.js"), items);
    verifyShirtLines(lines, items);
    return lines[0];
  }
  async function ensureCheckoutReady(item, fetcher, base = "/", shirt) {
    const items = shirt && shirtLines(item, shirt);
    const saved = items ? await ensureShirtItems(items, fetcher, base) : await ensureItem(item, fetcher, base);
    const endpoint = (path) => `${base.replace(/\/$/, "")}/${path}`;
    const mirror = await fetcher(endpoint("cart/update.js"), { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ attributes: { mp_customisation_session_id: item.properties.customisation_session_id } }) });
    if (!mirror.ok) throw new Error("Your customisation is saved, but checkout could not be prepared. Please try again.");
    // The add response alone is insufficient: confirm the persisted cart,
    // including the backup reference, before navigating to checkout.
    const response = await fetcher(endpoint("cart.js"), { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("Could not verify your customisation in the cart. Please try again.");
    const cart = await response.json();
    if (items) verifyShirtLines(findShirtLines(cart, items), items);
    const lines = (cart.items || []).filter(line => String(line.variant_id || line.id) === String(item.id));
    const persisted = lines.find(line => line.properties?.customisation_session_id === item.properties.customisation_session_id);
    if (!persisted || persisted.quantity !== item.quantity || !Object.entries(item.properties).every(([key, value]) => sameTextProperty(persisted.properties?.[key], value))
      || cart.attributes?.mp_customisation_session_id !== item.properties.customisation_session_id) {
      throw new Error("Shopify did not retain your customisation reference. Checkout has been stopped; please try again.");
    }
    if (lines.some(line => !sessionPattern.test(line.properties?.customisation_session_id || ""))) {
      throw new Error("Your cart also contains this plushie without customisation. Remove that item from the cart before checking out.");
    }
    return saved;
  }
  async function add(form, sessionId) {
    if (!sessionPattern.test(sessionId || "")) throw new Error("Your customisation reference is missing. Please try again.");
    const item = buildItem([...new FormData(form).entries()], sessionId);
    const base = root.Shopify?.routes?.root || "/";
    const fetcher = root.fetch.bind(root);
    const creatorShirt = new URLSearchParams(root.location.search).get("mp_creator_shirt");
    if (creatorShirt !== null) {
      const duration = root.location.pathname.match(/\/products\/build-your-meaningful-plushie-wa-b-(5|10|20)s\/?$/)?.[1];
      const stored = await loadCreatorShirt(creatorShirt);
      if (!duration || item.id !== billyVariants[duration] || stored?.duration !== duration ||
          stored.draft?.designId !== creatorShirt || !stored.printFile?.size || !stored.discounts?.some(code => /^VIP-SHIRT-/i.test(code))) {
        throw new Error("Your saved Billy shirt is unavailable for this product. Return to the creator popup and choose your speaker again.");
      }
      const shirt = { ...stored, variantId: billyShirtVariant };
      const line = await ensureCheckoutReady(item, fetcher, base, shirt);
      await applyCreatorDiscounts(stored.discounts, fetcher, base, true);
      return line;
    }
    const shirt = [...root.document.querySelectorAll("meaningful-tee-customizer")]
      .map(block => block.getShirtForForm?.(form)).find(Boolean);
    return ensureCheckoutReady(item, fetcher, base, shirt);
  }
  async function addWithShirt(form, block) {
    const shirt = block.getShirtForForm(form);
    if (!shirt) throw new Error("Select the custom shirt and try again.");
    const item = buildItem([...new FormData(form).entries()]);
    return ensureShirtItems(shirtLines(item, shirt), root.fetch.bind(root), root.Shopify?.routes?.root || "/");
  }
  const api = { buildItem, ensureItem, ensureCheckoutReady, controls, controlForEvent, isCheckoutControl, add, addWithShirt, shirtValidationMessage, reportShirtValidity, saveCreatorShirt, loadCreatorShirt, applyCreatorDiscounts };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.MPCustomisationCart = api;
})(typeof window !== "undefined" ? window : null);
