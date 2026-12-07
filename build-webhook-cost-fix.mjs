import { readFileSync, writeFileSync } from "node:fs";
const source = readFileSync("./build-shirt-pilot.mjs", "utf8");
const anchor = 'git("-C", root, "apply", patch);';
if (source.split(anchor).length !== 2) throw new Error("Shirt pilot build script changed");
writeFileSync("./build-shirt-pilot-with-hotfix.mjs", source.replace(anchor, anchor + '\n  git("-C", root, "apply", "--check", "webhook-cost.patch");\n  git("-C", root, "apply", "webhook-cost.patch");'));
await import("./build-shirt-pilot-with-hotfix.mjs");
