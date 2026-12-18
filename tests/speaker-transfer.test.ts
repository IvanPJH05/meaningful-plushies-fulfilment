import test from "node:test";
import assert from "node:assert/strict";
import {copyLocation,verifyMatch,sha} from "../lib/speaker-copy.ts";
import {wav,makeTransfer,checkTransfer,hz,individualMatches} from "../lib/speaker-transfer.ts";
import {playbackSamples} from "../lib/speaker-audio.ts";

const rows=["2178 BILLY.mp3","TT1526 BILLY.mp3"].map((file,i)=>({
  id:"item"+i,label:file,file,length:hz*(i+2),sha256:sha("test"+i)
}));

test("sample map keeps pauses inside each order and omits five-second gaps",()=>{
  const map=makeTransfer("a",rows);
  assert.equal(map.frames,12*hz);
  assert.equal(map.entries[1].start,8*hz);
  checkTransfer(map,"a",map.frames+Math.round(.03*hz));
  assert.throws(()=>checkTransfer(map,"b",map.frames));
  assert.throws(()=>checkTransfer(map,"a",map.frames-hz));
  assert.throws(()=>checkTransfer(makeTransfer("a",[rows[0],rows[0]]),"a",11*hz));
  map.entries[0].start+=hz;
  assert.throws(()=>checkTransfer(map,"a",map.frames));
});

test("separate files match by order, never by position or character alone",()=>{
  assert.deepEqual(individualMatches(["007-TT1526 BILLY.wav","002-2178 BILLY.wav"],rows),["item1","item0"]);
  assert.throws(()=>individualMatches(["2178 BILLY.wav","007-2178 BILLY.wav"],rows));
  assert.throws(()=>individualMatches(["2178 BILLY.wav"],[rows[0],rows[0]]));
  assert.throws(()=>individualMatches(["2179 BILLY.wav"],rows));
});

test("copy is isolated by order and exact original, including changed bytes at the same URL",()=>{
  const key=copyLocation("item1",sha("one"));
  assert.notDeepEqual(key,copyLocation("item2",sha("one")));
  assert.notDeepEqual(key,copyLocation("item1",sha("two")));
});

test("silent, damaged, shifted and wrong same-length files fail verification",()=>{
  const clip=Float32Array.from({length:hz*2},(_,i)=>Math.sin(i*.12+i*i*1e-6)*(.22+.18*Math.sin(i/hz*8)));
  const original=Buffer.from(wav(clip).subarray(44));
  assert.ok(verifyMatch(original,Buffer.from(wav(clip.map(x=>x*.6))))>.99);
  for(const bad of [clip,new Float32Array(hz*2),clip.slice(hz),clip.slice().reverse(),new Float32Array(0)])
    assert.throws(()=>verifyMatch(original,Buffer.from(wav(bad))));
  assert.throws(()=>verifyMatch(original,Buffer.from("not an audio file")));
});

test("only the countdown plays the prepared speaker copy",()=>{
  const original=Float32Array.of(.5),enhanced=Float32Array.of(.2);
  assert.equal(playbackSamples("check",original,enhanced),original);
  assert.equal(playbackSamples("archive",original,enhanced),original);
  assert.equal(playbackSamples("record",original,enhanced),enhanced);
});
