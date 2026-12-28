export type CharmStep = "checking" | "remove" | "tap" | "writing" | "saving" | "retry" | "ready";
export const charmInstructions:Record<CharmStep,string> = {
  checking:"Connecting to the NFC reader…",
  remove:"Lift the card off the reader first.",
  tap:"Tap the charm on the NFC reader. Keep it there.",
  writing:"Keep the charm still. Writing and checking the link…",
  saving:"Card verified. Saving the pairing…",
  retry:"Lift the charm, then retry with the same card.",
  ready:"NFC verified. Remove the charm and scan the shipping label."
};

const helper = "http://127.0.0.1:17654/";
const uidPattern = /^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/;
export async function writePackingCharm(
  order:{orderId:string;orderBarcode:string},
  signal:AbortSignal,
  show:(step:CharmStep)=>void,
  request:(body:object)=>Promise<{cardCode:string;url?:string;password?:string;paired?:boolean}>,
  fetcher:typeof fetch=fetch,
  pause:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,350))
){
  async function reader(path:string,body?:object){
    signal.throwIfAborted();
    const response=await fetcher(helper+path,{
      cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(body?15000:5000)]),
      ...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})
    }).catch(()=>{throw Error("Start the Windows NFC Helper, allow local network access and retry.");});
    if(response.status===404)throw Error("Install the latest Windows NFC Helper, restart it and retry.");
    const result=await response.json();
    if(!response.ok||result.ok!==true)throw Error(result.error||"Check the NFC reader and retry.");
    return result;
  }
  // Require a fresh tap so a tag left on the reader cannot receive the next order.
  let empty=false, uid="";
  let last="";
  while(!uid){
    const card=await reader("card-present");
    signal.throwIfAborted();
    if(card.uid===null||card.uid==="")empty=true;
    else if(typeof card.uid!=="string"||!uidPattern.test(card.uid))throw Error("Cannot identify the charm. Check the NFC reader.");
    else if(empty){uid=card.uid;break;}
    const step=empty?"tap":"remove";
    if(last!==step){show(step);last=step;}
    await pause();
  }
  show("writing");
  const tap={...order,uid};
  const {cardCode,url,password}=await request({...tap,action:"prepareCharm"});
  if(!/^NFC-\d{6,12}$/.test(cardCode)||!url||!/^https:\/\/meaningfulplushies\.com\/apps\/closer\/n\/[0-9a-f]{32}$/.test(url)||!password)
    throw Error("Could not prepare this charm. Check the order and retry.");
  // The helper validates the same physical chip, protects existing data and reads back every page.
  const result=await reader("write-camera",{uid,url,label:cardCode,password});
  signal.throwIfAborted();
  if(result.verified!==true)throw Error("The reader could not verify this charm.");
  show("saving");
  const saved=await request({...tap,cardCode,action:"verifyCharm",verified:true});
  signal.throwIfAborted();
  if(saved.paired!==true||saved.cardCode!==cardCode)throw Error("Pairing was not confirmed. Retry with the same charm.");
  return cardCode;
}
