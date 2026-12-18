import test from "node:test";
import assert from "node:assert/strict";
import {speakerSummary,nextSpeaker,recordingKey} from "../lib/speaker-batches.ts";
import {holdAt,loudness,normalize,rate,speakerCue,speechBounds,timedRecording,waveformPeaks} from "../lib/speaker-audio.ts";

const item=(stage:string,status="sent_for_sewing",disposition="active")=>({disposition,stage,fulfilment_orders:{status}});
test("the final pack archives the batch and a reopened item returns it to the active list",()=>{
  const rows=[item("packed"),item("at_tailor"),item("returned","issue","deferred"),item("received","new_order","removed")];
  assert.deepEqual(speakerSummary(rows),{total:2,packed:1,archived:false});
  rows[1]=item("packed","packed");
  assert.deepEqual(speakerSummary(rows),{total:2,packed:2,archived:true});
  rows[1]=item("audio_passed");
  assert.equal(speakerSummary(rows).archived,false);
});
test("later shipping stages count, empty batches never count as completed",()=>{
  assert.equal(speakerSummary([item("delivered"),item("collected"),item("returned","packed"),item("packed","shipped")]).archived,true);
  assert.deepEqual(speakerSummary([item("packed","packed","removed")]),{total:0,packed:0,archived:false});
  assert.equal(speakerSummary([]).archived,false);
});
test("skip packed and checked orders and revisit replaced recordings",()=>{
  const orders=["A","B","C"].map((id,i)=>({id,revision:"v1",label:id,character:"",packed:i===1}));
  const done=new Set([recordingKey(orders[0])]);
  assert.equal(nextSpeaker(orders,done)?.id,"C");
  done.add(recordingKey(orders[2]));
  assert.equal(nextSpeaker(orders,done),undefined);
  orders[0].revision="v2";
  assert.equal(nextSpeaker(orders,done,2)?.id,"A");
});
test("cues use the playback clock, including grace and release",()=>{
  assert.deepEqual([0,1,2,2.999,3,3.199,3.2,5,6.199,6.2,7.2].map(t=>speakerCue(t,3)),
    ["3","2","1","1","hold","hold","hold","hold","hold","release","check"]);
});
test("waveform keeps short peaks of both polarities and the final partial slice",()=>{
  const samples=Float32Array.of(-.5,.25,0,0,0,0,.75);
  assert.deepEqual([...waveformPeaks(samples,3)],[.5,0,.75]);
  assert.deepEqual(waveformPeaks(samples,320),Float32Array.of(.5,.25,0,0,0,0,.75));
  assert.deepEqual([...waveformPeaks(new Float32Array(100),2)],[0,0]);
});
test("trim only the ends and keep a pause between two words",()=>{
  const levels=Array.from({length:400},(_,i)=>i>=50&&i<100||i>=300&&i<350?-15:-90);
  const result=speechBounds(levels,levels,levels.map(v=>v>-40?1:0),4);
  assert.ok(result.start>0 && result.start<.5 && result.end>3.5 && result.end<4);
  const sound=new Float32Array(rate*4);
  for(let i=0;i<sound.length;i++)if(levels[Math.floor(i/480)]>-30)sound[i]=.2*Math.sin(i/10);
  const timed=timedRecording(sound,.5,3.5);
  assert.equal(timed.length,Math.round(rate*7.2));
  assert.deepEqual(timed.subarray(3.2*rate,6.2*rate),sound.subarray(rate/2,rate*3.5));
  assert.ok(timed.subarray(0,3.2*rate).every(v=>v===0));
  assert.ok(timed.subarray(-rate).every(v=>v===0));
  const peaks=waveformPeaks(timed,72); // 100 ms per bar
  assert.equal(holdAt,3);
  assert.equal(peaks.findIndex(v=>v>0),32);
  assert.ok(peaks.subarray(37,57).every(v=>v===0));
  assert.ok(peaks[61]>0 && peaks.subarray(62).every(v=>v===0));
  assert.equal(speechBounds(levels,levels,levels.map(()=>0),4).end,4);
});
test("reject silence and reach a consistent loudness for soft and loud voices",()=>{
  assert.throws(()=>normalize(new Float32Array(rate),-17),/No clear sound/);
  for(const gain of [.01,.65]){
    const out=normalize(Float32Array.from({length:rate},(_,i)=>gain*Math.sin(i/18)),-17);
    assert.ok(Math.abs(loudness(out)+17)<.15);
    assert.ok(out.every(v=>Math.abs(v)<.82));
  }
});
