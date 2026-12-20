import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {PDFDocument,PDFArray,PDFRawStream,decodePDFRawStream} from "pdf-lib";
import {createShirtBatchPdf} from "./shirt-print-batch.ts";

test("new shirt branding preserves saved JPEG bytes and actual print dimensions on A4 and rotated A1 sheets",async()=>{
 const artwork=await sharp({create:{width:1937,height:945,channels:3,background:"#668da4"}}).jpeg().toBuffer();
 for(const paper of ["A4","A1"] as const){
  const bytes=await createShirtBatchPdf([{id:"test",artwork,creator:true,orderNumber:"2169"}],paper),pdf=await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(),1);
  assert.deepEqual(pdf.getPage(0).getSize(),{width:(paper==="A4"?210:594)*72/25.4,height:(paper==="A4"?297:841)*72/25.4});
  assert.ok(Buffer.from(bytes).includes(artwork),"Customer artwork is embedded unchanged rather than re-encoded");
  const streams=pdf.getPage(0).node.Contents();
  assert.ok(streams instanceof PDFArray);
  const commands=streams.asArray().map(ref=>{const stream=pdf.context.lookup(ref);assert.ok(stream instanceof PDFRawStream);return Buffer.from(decodePDFRawStream(stream).decode()).toString("latin1");}).join("");
  assert.ok(commands.includes(Buffer.from("ORDER #2169 | VIP-TEST").toString("hex").toUpperCase()),"Actual PDF cutting margin contains the order number and item reference");
 }
 const unknown=await sharp({create:{width:400,height:400,channels:3,background:"white"}}).jpeg().toBuffer();
 await assert.rejects(createShirtBatchPdf([{id:"old-layout",artwork:unknown}],"A4"),/unsupported print layout/);
});
