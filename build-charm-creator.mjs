import {execFileSync} from 'node:child_process';
await import('./build-webhook-cost-fix.mjs');
execFileSync('git',['apply','--check','charm-creator.patch'],{stdio:'inherit'});
execFileSync('git',['apply','charm-creator.patch'],{stdio:'inherit'});

import {readFileSync,writeFileSync} from "node:fs";
for(const patch of ["billy-importer.patch","billy-vip-contact.patch"]) {
  execFileSync("git",["apply","--check",patch],{stdio:"inherit"});
  execFileSync("git",["apply",patch],{stdio:"inherit"});
}
const webhookPath="app/api/shopify/webhooks/orders-create/route.ts";
const webhook=readFileSync(webhookPath,"utf8");
const orderLines="const orderLineItems = Array.isArray(fullOrder.lineItems) ? fullOrder.lineItems : [];";
if(webhook.split(orderLines).length!==2) throw new Error("Shopify order line mapping has changed.");
writeFileSync(webhookPath,webhook.replace(orderLines,`const shopifyLines = Array.isArray(fullOrder.lineItems) ? fullOrder.lineItems : [];
    const shopifyLinesById = new Map(shopifyLines.map(line => [textValue(objectValue(line).id), line]));
    const orderLineItems = ordersToSave.map((order, index) => shopifyLinesById.get(order.shopifyLineItemId || "") ?? shopifyLines[index]);`));
const configPath="next.config.ts";
const config=readFileSync(configPath,"utf8");
const anchor="  outputFileTracingIncludes: {";
if(config.split(anchor).length!==2) throw new Error("Next tracing configuration changed.");
writeFileSync(configPath,config.replace(anchor,anchor+'\n    "/closer-proxy/customise-billy{,/**}": ["./public/billy-customise/**/*"],'));
