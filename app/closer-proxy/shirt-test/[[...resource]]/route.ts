import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { GET as readShirt, POST as submitShirt } from "@/app/api/shirt-customisation/route";
import { verifyUgcProxy } from "@/lib/shopify-proxy-auth";

export const runtime = "nodejs";
type Context = { params: Promise<{ resource?: string[] }> };
const root = path.join(process.cwd(), "public", "shirt-test");
const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};
const staticFiles = new Set([
  "upload.css", "upload.js", "customisation-cart.js",
  "assets/tee-customizer.css", "assets/tee-customizer.js", "assets/meaningful-plushies-logo.webp",
]);
const photo = /^assets\/(?:tootsie|dinosaur|hunnie|dragon-warrior)-(?:front|side|back)\.jpg$/;
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function storefrontBase(request: NextRequest) {
  try {
    verifyUgcProxy(request.nextUrl);
  } catch {
    return null;
  }
  const prefix = request.nextUrl.searchParams.get("path_prefix");
  return prefix && /^\/(?:a|apps|community|tools)\/[a-z0-9_-]+\/?$/i.test(prefix)
    ? `${prefix.replace(/\/$/, "")}/shirt-test/`
    : null;
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers });
}

export async function GET(request: NextRequest, { params }: Context) {
  const base = storefrontBase(request);
  if (!base) return error("Open the shirt customiser from the storefront.", 403);
  const resource = (await params).resource?.join("/") || "index.html";
  if (resource === "submit" && request.nextUrl.searchParams.get("action") === "link") return readShirt(request);
  if (resource !== "index.html" && !staticFiles.has(resource) && !photo.test(resource)) {
    return error("Page not found.", 404);
  }
  const file = await readFile(path.join(root, resource));
  const contentType = contentTypes[path.extname(resource)];
  if (resource === "index.html") {
    const html = file.toString("utf8").replace("<head>", () =>
      `<head>\n  <base href="${base}">\n  <meta name="shirt-test-proxy" content="true">`,
    );
    return new Response(html, { headers: { ...headers, "Content-Type": contentType } });
  }
  return new Response(Uint8Array.from(file), { headers: { ...headers, "Content-Type": contentType } });
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!storefrontBase(request)) return error("Open the shirt customiser from the storefront.", 403);
  const resource = (await params).resource;
  if (resource?.length !== 1 || resource[0] !== "submit" || request.nextUrl.searchParams.get("action") !== "submit") {
    return error("Page not found.", 404);
  }
  return submitShirt(request);
}
