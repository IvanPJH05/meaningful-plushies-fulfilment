import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
await import("./build-charm-creator.mjs");
execFileSync("git",["apply","--check","billy-order-pairing.patch"],{stdio:"inherit"});
execFileSync("git",["apply","billy-order-pairing.patch"],{stdio:"inherit"});
const config=readFileSync("next.config.ts","utf8");
const anchor="  outputFileTracingIncludes: {";
if(config.split(anchor).length!==2) throw new Error("Next tracing configuration changed.");
writeFileSync("next.config.ts",config.replace(anchor,anchor+'\n    "/closer-proxy/customise-billy{,/**}": ["./public/billy-customise/**/*"],'));
