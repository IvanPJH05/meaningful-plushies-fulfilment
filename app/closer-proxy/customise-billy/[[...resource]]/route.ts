import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { createCompleteNowSession, createVoiceUpload, normaliseCustomisationForm, saveSubmittedSession } from "@/lib/customisation";
import { claimVipProduct, registerVipCreator } from "@/lib/creator-vip";
import { verifyUgcProxy } from "@/lib/shopify-proxy-auth";

export const runtime = "nodejs";
type Context = { params: Promise<{ resource?: string[] }> };

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
const files = {
  "index.html": "text/html; charset=utf-8",
  "billy.css": "text/css; charset=utf-8",
  "billy.js": "text/javascript; charset=utf-8",
  "cart.js": "text/javascript; charset=utf-8",
};
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });
const vipProducts: Record<number, string> = {
  5: "build-your-meaningful-plushie-wa-b-5s",
  10: "build-your-meaningful-plushie-wa-b-10s",
  20: "build-your-meaningful-plushie-wa-b-20s",
};

function vipContact(input: unknown) {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const read = (key: string) => typeof value[key] === "string" ? value[key].trim() : "";
  const name = read("name"), email = read("email"), phone = read("phone"), address = read("address");
  return name && name.length <= 100 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    phone.length <= 24 && /^\+?[\d\s().-]+$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, "")) &&
    address.length >= 8 && address.length <= 500 && value.consent === true
    ? { name, email, phone, address } : null;
}

function vipError(error?: string) {
  if (error === "used_invite") return "This VIP code has already been redeemed.";
  if (error === "duplicate_creator") return "This phone number is already registered to a creator.";
  if (error === "product_already_selected") return "This VIP code has already been reserved for a different product.";
  if (error === "invalid_invite") return "That VIP code is invalid. Check the code we sent you.";
  return "Check your details and tick the agreement box.";
}

function storefrontPrefix(request: NextRequest) {
  try {
    verifyUgcProxy(request.nextUrl);
    const prefix = request.nextUrl.searchParams.get("path_prefix");
    return prefix && /^\/(?:a|apps|community|tools)\/[a-z0-9_-]+\/?$/i.test(prefix) ? prefix.replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest, { params }: Context) {
  const prefix = storefrontPrefix(request);
  if (!prefix) return json({ error: "Open Billy’s customiser from the Meaningful Plushies storefront." }, 403);
  const resource = (await params).resource?.join("/") || "index.html";
  if (!Object.hasOwn(files, resource)) return json({ error: "Page not found." }, 404);
  const content = await readFile(path.join(process.cwd(), "public", "billy-customise", resource), "utf8");
  const body = resource === "index.html" ? content.replace("<head>", `<head>\n  <base href="${prefix}/customise-billy/">`) : content;
  return new Response(body, { headers: { ...headers, "Content-Type": files[resource as keyof typeof files] } });
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!storefrontPrefix(request)) return json({ error: "Open Billy’s customiser from the Meaningful Plushies storefront." }, 403);
  const action = (await params).resource?.join("/");
  if (action !== "prepare" && action !== "save") return json({ error: "Page not found." }, 404);

  try {
    const body = await request.json();
    const form = normaliseCustomisationForm(body?.form);
    if (!form || body.form.plushName.trim().length > 17 || form.meaningfulNote.length > 500 ||
      !/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/.test(form.birthDate)) {
      return json({ error: "Please complete the birth certificate fields." }, 400);
    }
    if (action === "prepare") {
      const name = typeof body.fileName === "string" ? body.fileName : "";
      const type = typeof body.contentType === "string" ? body.contentType : "";
      if (!/\.(m4a|mp3|wav|ogg|webm|mp4|aac)$/i.test(name) || !Number.isSafeInteger(body.size) ||
        body.size < 1 || body.size > 12 * 1024 * 1024) return json({ error: "Choose a supported voice file under 12 MB." }, 400);
      const contact = vipContact(body.vip);
      const product = Number.isInteger(body.seconds) ? vipProducts[body.seconds] : undefined;
      if (!contact || !product) return json({ error: vipError("invalid_details") }, 400);
      const registration = await registerVipCreator({
        invite: body.vip.invite, name: contact.name, phone: contact.phone, consent: true,
      });
      if ("error" in registration) return json({ error: vipError(registration.error) }, 400);
      const claim = registration.claimToken
        ? await claimVipProduct({ invite: body.vip.invite, claimToken: registration.claimToken, product })
        : registration;
      if ("error" in claim) return json({ error: vipError(claim.error) }, 400);
      const discounts = [claim.discount];
      if ("shippingDiscount" in claim && claim.shippingDiscount) discounts.push(claim.shippingDiscount);
      const session = await createCompleteNowSession(contact);
      const upload = await createVoiceUpload(session.token, name, type);
      return json({ sessionId: session.id, token: session.token, upload, discounts });
    }
    if (typeof body.token !== "string" || typeof body.voiceStoragePath !== "string") {
      return json({ error: "Please upload your voice before saving." }, 400);
    }
    const saved = await saveSubmittedSession(body.token, form, body.voiceStoragePath);
    return json({ sessionId: saved.sessionId });
  } catch (error) {
    console.error("Billy customisation could not be saved", error);
    return json({ error: "We couldn’t save your customisation. Please try again." }, 400);
  }
}
