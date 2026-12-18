// All processing stays on the staff device. One timeline drives both the
// audio and the visual cues, including silence between words.
export const rate = 48000;
export const holdAt = 3;
export const voiceAt = holdAt + 0.2;
export const releaseTime = 1;
export function speakerCue(elapsed: number, length: number) {
  if (elapsed < holdAt) return String(Math.min(holdAt, Math.ceil(holdAt - elapsed)));
  if (elapsed < voiceAt + length) return "hold";
  if (elapsed < voiceAt + length + releaseTime) return "release";
  return "check";
}

// Use the loudest sample of either polarity in each time slice. Sampling
// individual points can hide short consonants or make a pause look noisy.
export function waveformPeaks(samples:Float32Array, columns:number) {
  const count = Math.min(samples.length, columns);
  const peaks = new Float32Array(count);
  let start = 0;
  for (let column = 0; column < count; column++) {
    const end = Math.floor((column + 1) * samples.length / count);
    let peak = 0;
    for (; start < end; start++) peak = Math.max(peak, Math.abs(samples[start]));
    peaks[column] = peak;
  }
  return peaks;
}

export type Preset = "Auto" | "Volume only" | "Gentle" | "Voice focus" | "Max";
const frame = 480;
const gain = (db:number) => 10 ** (db/20);
const db = (power:number) => 10*Math.log10(Math.max(power,1e-12));

function percentile(values:number[], p:number) {
  const sorted = values.slice().sort((a,b)=>a-b);
  return sorted[Math.floor(p*(sorted.length-1))] ?? -120;
}

function levels(samples:Float32Array) {
  const values:number[] = [];
  for (let i=0; i+frame<=samples.length; i+=frame) {
    let sum=0;
    for(let j=i; j<i+frame; j++) sum+=samples[j]**2;
    values.push(db(sum/frame));
  }
  return values;
}

// K weighting and overlapping, gated 400 ms windows for 48 kHz mono.
export function loudness(samples:Float32Array) {
  let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0,sum=0;
  const blocks:number[]=[];
  for(let i=0;i<samples.length;i++){
    const x=samples[i];
    const y=1.53512486*x-2.69169619*x1+1.19839281*x2+1.69065929*y1-.73248077*y2;
    const z=y-2*y1+y2+1.99004745*z1-.99007225*z2;
    x2=x1;x1=x;y2=y1;y1=y;z2=z1;z1=z;
    sum+=z*z;
    if((i+1)%4800===0){blocks.push(sum/4800);sum=0;}
  }
  if(!blocks.length) return db(sum/Math.max(1,samples.length))-.691;
  const powers:number[]=[];
  const width=Math.min(4,blocks.length);
  for(let i=width;i<=blocks.length;i++){
    const power=blocks.slice(i-width,i).reduce((a,b)=>a+b,0)/width;
    if(db(power)-.691>=-70) powers.push(power);
  }
  const mean=(a:number[])=>a.reduce((a,b)=>a+b,0)/Math.max(a.length,1);
  const gate=mean(powers)*.1;
  return db(mean(powers.filter(p=>p>=gate)))-.691;
}

export function normalize(samples:Float32Array, target:number) {
  let measured=loudness(samples);
  if(!Number.isFinite(measured)||measured < -55) throw Error("No clear sound. Check the original recording.");
  let change=target-measured;
  const output=new Float32Array(samples.length);
  for(let attempt=0;attempt<5;attempt++){
    const multiplier=gain(change);
    for(let i=0;i<samples.length;i++){
      const x=samples[i]*multiplier;
      // Soft knee to keep transient peaks below full scale.
      output[i]=Math.abs(x)<.65 ? x : Math.sign(x)*(.65+.16*Math.tanh((Math.abs(x)-.65)/.16));
    }
    measured=loudness(output);
    if(Math.abs(measured-target)<.15) break;
    change+=Math.min(2,target-measured);
  }
  return output;
}

export function speechBounds(raw:number[],clean:number[],vad:number[],seconds:number) {
  const floor=Math.max(-62,percentile(raw,.95)-38);
  const hits:number[]=[];
  for(let i=0;i<vad.length;i++) {
    const prob=vad.slice(Math.max(0,i-2),i+3).reduce((a,b)=>a+b,0)/5;
    if(prob>=.47 && raw[i]>floor) hits.push(i);
  }
  if(hits.length<6 || !hits.some(i=>vad[i]>=.65)) return {start:0,end:seconds,uncertain:true};
  let first=hits[0]-4,last=hits[hits.length-1]+7;
  for(let i=1;i<clean.length-1;i++){
    if(clean[i-1]>-44 && clean[i]>-44 && clean[i+1]>-44){
      first=Math.min(first,i-5);last=Math.max(last,i+8);
    }
  }
  return {start:Math.max(0,first/100),end:Math.min(seconds,last/100),uncertain:false};
}

function recommend(raw:number[],clean:number[],vad:number[]):Preset {
  const speech:number[]=[], pauses:number[]=[], loss:number[]=[];
  for(let i=0;i<raw.length;i++){
    if(vad[i]>.65 && raw[i]>-48){speech.push(raw[i]);loss.push(raw[i]-clean[i]);}
    else if(vad[i]<.16 && raw[i]>-78) pauses.push(i);
  }
  if(speech.length<Math.max(30,raw.length*.12) || pauses.length<20) return "Gentle";
  const reference=percentile(speech,.5);
  const noise=percentile(pauses.map(i=>raw[i]),.65)-reference;
  const reduction=percentile(pauses.map(i=>raw[i]-clean[i]),.5);
  const damage=percentile(loss,.9);
  if(noise<=-32 || damage>4.5 || reduction<3) return "Gentle";
  return noise>-18 && damage<2.5 && reduction>=7 ? "Max" : "Voice focus";
}

let model:Promise<import("@shiguredo/rnnoise-wasm").Rnnoise> | undefined;
async function filter(samples:Float32Array, type:BiquadFilterType, frequency:number) {
  const context=new OfflineAudioContext(1,samples.length,rate);
  const source=context.createBufferSource();
  source.buffer=context.createBuffer(1,samples.length,rate);
  source.buffer.getChannelData(0).set(samples);
  const eq=context.createBiquadFilter();
  eq.type=type;eq.frequency.value=frequency;
  if(type==="peaking"){eq.gain.value=1.7;eq.Q.value=.85;}
  source.connect(eq).connect(context.destination);
  source.start();
  return (await context.startRendering()).getChannelData(0);
}

export async function analyseRecording(bytes:ArrayBuffer,signal:AbortSignal) {
  const audio=await new OfflineAudioContext(1,1,rate).decodeAudioData(bytes);
  if(audio.duration>300) throw Error("This recording is over five minutes. Check the order.");
  const original=new Float32Array(audio.length);
  for(let c=0;c<audio.numberOfChannels;c++){
    const channel=audio.getChannelData(c);
    for(let i=0;i<audio.length;i++) original[i]+=channel[i]/audio.numberOfChannels;
  }
  const raw=await filter(normalize(original,-20),"highpass",95);
  signal.throwIfAborted();
  model ??= import("@shiguredo/rnnoise-wasm").then(m=>m.Rnnoise.load()).catch(err=>{model=undefined; throw err;});
  const noise=(await model).createDenoiseState();
  const clean=new Float32Array(raw.length);
  const vad:number[]=[];
  try{
    const block=new Float32Array(frame);
    // Feed a quiet lead-in and flush the model's two frames of latency.
    for(let i=-18;i<Math.ceil(raw.length/frame)+2;i++){
      if(i%100===0){await new Promise(resolve=>setTimeout(resolve,0));signal.throwIfAborted();}
      for(let j=0;j<frame;j++) block[j]=(raw[i*frame+j]??0)*24000;
      const prob=noise.processFrame(block);
      if(i>=0 && i*frame<raw.length) vad.push(prob);
      if(i>=2) for(let j=0;j<frame;j++) clean[(i-2)*frame+j]=block[j]/24000;
    }
  }finally{noise.destroy();}
  const input=levels(raw),output=levels(clean);
  return {original,raw,clean,pick:recommend(input,output,vad),seconds:audio.duration,
    ...speechBounds(input,output,vad,audio.duration)};
}

export type Recording=Awaited<ReturnType<typeof analyseRecording>>;

// The only action that can select a production copy is recording onto a speaker.
export function playbackSamples(purpose:"check"|"archive"|"record",original:Float32Array,prepared:Float32Array) {
  return purpose==="record"?prepared:original;
}
export async function enhanceRecording(recording:Recording,preset:Preset,target:number){
  const mode=preset==="Auto"?recording.pick:preset;
  if(mode==="Volume only") return normalize(recording.original,target);
  const mix=mode==="Gentle"?0:mode==="Voice focus"?.78:1;
  const blended=recording.raw.map((x,i)=>x*(1-mix)+mix*recording.clean[i]);
  const samples=await filter(blended,"peaking",2800);
  let envelope=0;
  for(let i=0;i<samples.length;i++){
    const v=Math.abs(samples[i]);
    envelope+=(v-envelope)*(v>envelope?.001735:.00016);
    if(envelope>.12) samples[i]*=(envelope/.12)**(1/1.7-1);
  }
  return normalize(samples,target);
}

export function timedRecording(samples:Float32Array,start:number,end:number){
  const voice=samples.subarray(Math.round(start*rate),Math.round(end*rate));
  if(!voice.length || loudness(voice)<-55) throw Error("No clear sound. Check the original recording.");
  const result=new Float32Array(Math.round((voiceAt+releaseTime)*rate)+voice.length);
  result.set(voice,Math.round(voiceAt*rate));
  return result;
}
