import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import { hz, maxFrames, wav } from "./speaker-transfer.ts";

export function sha(bytes:Buffer|string) {
  return createHash("sha256").update(bytes).digest("hex");
}

// A changed original cannot resolve to the previous enhanced file, even if the
// order number, storage URL and batch membership all stay the same.
export function copyLocation(orderId:string,originalHash:string){
  return {folder:"speaker-capcut-v1/"+sha(orderId),name:originalHash+".wav"};
}

function levels(pcm:Buffer) {
  const block=hz/50;
  const a=[];
  for(let i=0;i+block*2<=pcm.length;i+=block*2){
    let power=0;
    for(let j=0;j<block;j++)power+=pcm.readInt16LE(i+j*2)**2;
    a.push(Math.sqrt(power/block));
  }
  return a;
}

// A similar loud/quiet pattern is insufficient. Compare waveform samples
// distributed throughout the clip, allowing small codec and filter delays.
function waveformMatch(a:Buffer,b:Buffer) {
  const n=Math.min(a.length,b.length)/2;
  const margin=Math.round(hz*.012);
  const stride=Math.max(1,Math.floor(n/8000));
  const x=new Int16Array(a.buffer,a.byteOffset,a.length/2);
  const y=new Int16Array(b.buffer,b.byteOffset,b.length/2);
  let best=0;
  for(let lag=-margin;lag<=margin;lag++){
    let ab=0,aa=0,bb=0;
    for(let i=margin;i<n-margin;i+=stride){
      const s=x[i],t=y[i+lag];
      ab+=s*t;aa+=s*s;bb+=t*t;
    }
    if(aa&&bb) best=Math.max(best,Math.abs(ab)/Math.sqrt(aa*bb));
  }
  return best;
}

export function verifyMatch(original:Buffer, candidate:Buffer){
  const n=(candidate.length-44)/2;
  if(!Number.isInteger(n)||n<1||n>maxFrames||
    !candidate.subarray(0,44).equals(Buffer.from(wav(new Float32Array(n)).subarray(0,44))))
    throw Error("Use a mono WAV prepared by Speaker recording.");
  const pcm=candidate.subarray(44);
  if(Math.abs(original.length-pcm.length)>2*hz*.08)
    throw Error("Length mismatch. Check the order and export without cuts or speed changes.");
  const a=levels(original),b=levels(pcm),count=Math.min(a.length,b.length);
  if(count<10 || Math.max(...b)<100 || Math.max(...a)<100)
    throw Error("Silent or too short to verify. Check the original.");
  const mean=(v:number[])=>v.slice(0,count).reduce((sum,x)=>sum+x,0)/count;
  const ma=mean(a),mb=mean(b);
  let aa=0,bb=0,ab=0;
  for(let i=0;i<count;i++){
    const x=a[i]-ma,y=b[i]-mb;
    aa+=x*x;bb+=y*y;ab+=x*y;
  }
  const score=ab/Math.sqrt(aa*bb);
  if(!Number.isFinite(score)||score<.72 || waveformMatch(original,pcm)<.22)
    throw Error("The sound does not match the original closely enough. Review this order.");
  if(score>.999999 && original.length===pcm.length && original.every((_,i)=>i%2===1||Math.abs(original.readInt16LE(i)-pcm.readInt16LE(i))<=5))
    throw Error("This appears to be the original. Select the CapCut export.");
  return score;
}

export async function checkSpeakerCopy(mp3:Buffer, candidate:Buffer) {
  if(!ffmpeg) throw Error("Audio verification is unavailable.");
  // Only the trusted original MP3 goes through ffmpeg. The upload must be plain PCM.
  const dir=await mkdtemp(join(tmpdir(),"speaker-check-"));
  try {
    const file=join(dir,"original.mp3");
    await writeFile(file,mp3);
    const {stdout}=await promisify(execFile)(ffmpeg,[
      "-v","error","-nostdin","-protocol_whitelist","file,pipe","-f","mp3","-i",file,
      "-t","47","-ac","1","-ar",String(hz),"-f","s16le","pipe:1"
    ],{encoding:"buffer",maxBuffer:5_000_000,timeout:30000,windowsHide:true})
      .catch(()=>{throw Error("Could not verify the original recording.");});
    return verifyMatch(stdout,candidate);
  } finally {await rm(dir,{recursive:true,force:true});}
}
