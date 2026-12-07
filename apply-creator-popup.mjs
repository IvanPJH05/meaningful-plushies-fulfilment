import fs from "node:fs";
import { gunzipSync } from "node:zlib";
const overlay = JSON.parse(gunzipSync(fs.readFileSync("creator-popup-overlay.json.gz")).toString("utf8"));
for (const [file, content] of Object.entries(overlay)) { if (!fs.existsSync(file)) throw Error("Missing release file: " + file); fs.writeFileSync(file, content); }

const queueOverlay = JSON.parse(gunzipSync(fs.readFileSync("creator-shirt-queue-overlay.json.gz")).toString("utf8"));
for (const [file, content] of Object.entries(queueOverlay.files)) fs.writeFileSync(file, content);
function insertAt(file, needle, replacement) {
  const source = fs.readFileSync(file, "utf8");
  if (source.split(needle).length !== 2) throw Error("Expected one release edit in " + file);
  fs.writeFileSync(file, source.replace(needle, () => replacement));
}
const vipPath = "lib/creator-vip.ts";
if (!fs.readFileSync(vipPath, "utf8").includes("export function inviteCode(")) {
  insertAt(vipPath, "\nfunction inviteCode(", "\nexport function inviteCode(");
}
const creatorsPath = "app/closer-proxy/creators/route.ts";
const action = '  const action = url.searchParams.get("action");';
insertAt(creatorsPath, action, action + "\n" + queueOverlay.routeBlock);
const oldRoute = fs.readFileSync(creatorsPath, "utf8");
fs.writeFileSync(creatorsPath, 'import { saveCreatorShirtToPrintQueue } from "@/lib/creator-shirt-queue";\n' + oldRoute);

const freeShirtOverlay = JSON.parse(gunzipSync(fs.readFileSync("creator-free-shirt-overlay.json.gz")).toString("utf8"));
for (const [file, content] of Object.entries(freeShirtOverlay.files)) fs.writeFileSync(file, content);
const nativePath = "lib/creator-vip-native-discounts.ts";
const basicLookup = "... on DiscountCodeBasic { title status usageLimit }";
insertAt(nativePath, basicLookup, "... on DiscountCodeBasic { title status usageLimit combinesWith { productDiscounts } }");
fs.appendFileSync(nativePath, "\n" + freeShirtOverlay.nativeAdd);
const queueImport = 'import { saveCreatorShirtToPrintQueue } from "@/lib/creator-shirt-queue";';
insertAt(creatorsPath, queueImport, 'import { claimQueuedCreatorShirt, saveCreatorShirtToPrintQueue } from "@/lib/creator-shirt-queue";');
const creatorRoute = fs.readFileSync(creatorsPath, "utf8");
const response = "    return Response.json(result, { status, headers });";
const responseIndex = creatorRoute.lastIndexOf(response);
if (responseIndex === -1) throw Error("Missing claim response");
fs.writeFileSync(creatorsPath, creatorRoute.slice(0, responseIndex) + freeShirtOverlay.routeAdd + "\n" + creatorRoute.slice(responseIndex));
