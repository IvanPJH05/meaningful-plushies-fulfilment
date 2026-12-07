import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";

const repository = "https://github.com/IvanPJH05/meaningful-plushies-fulfilment.git";
const base = "4e20a6ac662942bce428287561b09b61dfadbebd";
const root = process.cwd();
const scratch = mkdtempSync(path.join(os.tmpdir(), "shirt-pilot-"));
const git = (...args) => execFileSync("git", args, { stdio: "inherit" });

try {
  const overlay = JSON.parse(gunzipSync(readFileSync(path.join(root, "shirt-pilot-overlay.gz"))).toString("utf8"));
  const overrides = new Map();
  for (const name of ["lib/shirt-print-batch.ts", "public/shirt-test/assets/tee-customizer.js", "public/shirt-test/assets/tee-customizer.css"]) {
    const sourceFile = path.join(root, name);
    if (existsSync(sourceFile)) overrides.set(name, readFileSync(sourceFile));
  }
  git("init", "--quiet", scratch);
  git("-C", scratch, "fetch", "--quiet", "--depth=1", repository, base);
  const tar = path.join(scratch, "base.tar");
  git("-C", scratch, "archive", "--format=tar", "--output", tar, base);
  execFileSync("tar", ["-xf", tar, "-C", root], { stdio: "inherit" });
  const patch = path.join(scratch, "pilot.patch");
  writeFileSync(patch, Buffer.from(overlay.patch, "base64"));
  git("-C", root, "apply", "--check", patch);
  git("-C", root, "apply", patch);
  git("-C", root, "apply", "--check", "webhook-cost.patch");
  git("-C", root, "apply", "webhook-cost.patch");
  for (const file of overlay.files) {
    const destination = path.resolve(root, file.name);
    if (!destination.startsWith(root + path.sep)) throw new Error("Invalid path in the shirt pilot archive.");
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, overrides.get(file.name) ?? Buffer.from(file.data, "base64"));
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
