// Sample positions, never silence detection, determine the order boundaries.
export const hz = 44100;
export const maxFrames = Math.floor((4_000_000 - 44) / 2);
export const maxTimeline = hz * 60 * 30;
export type Entry = {id:string; label:string; file:string; sha256:string; start:number; length:number};
export type Transfer = {format:"mp-voice-1"; batch:string; rate:number; frames:number; entries:Entry[]};

export function makeTransfer(batch:string, rows:Omit<Entry,"start">[]):Transfer {
  let frames=hz;
  const entries=rows.map((row,index)=>{
    if(index) frames+=5*hz;
    const start=frames;
    frames+=row.length;
    return {...row,start};
  });
  return {format:"mp-voice-1",batch,rate:hz,frames:frames+hz,entries};
}

export function checkTransfer(map:Transfer,batch:string,frames:number) {
  if(map?.format!=="mp-voice-1" || map.batch!==batch || map.rate!==hz ||
    !Array.isArray(map.entries) || !map.entries.length || map.entries.length>500 ||
    !Number.isInteger(map.frames) || map.frames>maxTimeline || Math.abs(frames-map.frames)>hz*.08)
    throw Error("Wrong batch or export length. Use the order map from the same ZIP and keep the timeline unchanged.");
  const seen=new Set<string>();
  let end=hz;
  for(const item of map.entries){
    if(!item || typeof item.id!=="string" || seen.has(item.id) || typeof item.file!=="string" ||
      typeof item.sha256!=="string" || !/^[a-f0-9]{64}$/.test(item.sha256) ||
      !Number.isSafeInteger(item.length) || item.length<1 || item.length>maxFrames || item.start!==end)
      throw Error("Invalid or duplicate order in the map. Download a fresh CapCut ZIP.");
    seen.add(item.id);
    end+=item.length+5*hz;
  }
  if(end-4*hz!==map.frames) throw Error("The order map has changed.");
}

export function individualMatches(names:string[], orders:{id:string;file:string}[]) {
  const key=(s:string)=>s.replace(/^\d{3,}-/,"").replace(/\.(mp3|wav)$/i,"").toUpperCase();
  const keys=names.map(key);
  return keys.map(name=>{
    const found=orders.filter(o=>key(o.file)===name);
    if(!found.length) throw Error("A filename does not match this batch. Keep the order number and character in each filename.");
    if(found.length!==1 || keys.indexOf(name)!==keys.lastIndexOf(name))
      throw Error("Duplicate or ambiguous order. Use the combined WAV and its order map instead.");
    return found[0].id;
  });
}

// CapCut accepts a single PCM wave. Silence between orders is outside the saved spans.
export function wav(samples:Float32Array) {
  const bytes=new Uint8Array(44+samples.length*2);
  const view=new DataView(bytes.buffer);
  const tag=(pos:number,s:string)=>bytes.set(new TextEncoder().encode(s),pos);
  tag(0,"RIFF");view.setUint32(4,bytes.length-8,true);tag(8,"WAVEfmt ");
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,hz,true);view.setUint32(28,hz*2,true);
  view.setUint16(32,2,true);view.setUint16(34,16,true);tag(36,"data");
  view.setUint32(40,bytes.length-44,true);
  samples.forEach((s,i)=>view.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,s))*32767),true));
  return bytes;
}

export async function mono(bytes:ArrayBuffer, sampleRate=hz) {
  const audio=await new OfflineAudioContext(1,1,sampleRate).decodeAudioData(bytes);
  const samples=new Float32Array(audio.length);
  for(let c=0;c<audio.numberOfChannels;c++){
    const channel=audio.getChannelData(c);
    for(let i=0;i<channel.length;i++) samples[i]+=channel[i]/audio.numberOfChannels;
  }
  return samples;
}
