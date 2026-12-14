/** Keep complete scans in arrival order while pairing/recording finishes. */
export function createPackingScanQueue(limit=20){
 const values:string[]=[];
 return {
  push(raw:string){const value=raw.trim();if(!value)return;if(value.length>512)throw Error("This scan is too long. Scan the order QR or NFC barcode again.");if(values.length>=limit)throw Error("The scanner queue is full. Wait for the current parcel, then scan again.");values.push(value);},
  peek(){return values[0];},shift(){return values.shift();},clear(){values.length=0;},get size(){return values.length;},
 };
}

export function isPackingCardScan(value:string,hasOrder:boolean){return /^NFC-\d{6,12}$/i.test(value)||hasOrder&&/^\d{6}$/.test(value);}

/** Capture keyboard-wedge scans even after a button or audio player took focus. */
export function capturePackingKey(event:Pick<KeyboardEvent,"key"|"ctrlKey"|"altKey"|"metaKey"|"repeat"|"preventDefault">,field:{value:string},receive:(value:string)=>void){
 if(event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
 if(event.key==="Enter"||event.key==="Tab"){
  if(!field.value.trim())return;
  event.preventDefault();const value=field.value;field.value="";receive(value);return;
 }
 if(event.key.length===1){event.preventDefault();field.value+=event.key;}
}
