'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=a=>a*Math.PI/180, deg=a=>a*180/Math.PI, wrap=a=>a>180?a-360:a< -180?a+360:a, esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const PAPER='#ffffff';
const paths={
expand:"M14 4H20V10 M20 4L13.5 10.5 M10 20H4V14 M4 20L10.5 13.5",
shrink:"M20 10H14V4 M14 10L21 3 M4 14H10V20 M10 14L3 21",
upload:"M12 15V3M7 8L12 3L17 8M3 15V19Q3 21 5 21H19Q21 21 21 19V15",
lock:"M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10ZM7 10V7A5 5 0 0 1 17 7V10M12 14V17",

undo:"M9 5 3 11 9 17 M4 11H14C18 11 21 13 21 19",
redo:"M15 5 21 11 15 17 M20 11H10C6 11 3 13 3 19",
mug:"M3 8H17V15Q17 20 12 20H8Q3 20 3 15Z M17 9H19C24 9 23 16 17 16 M6 2V4 M10 2V4 M14 2V4",
download:"M12 3V15M7 10L12 15L17 10 M3 15V19Q3 21 5 21H19Q21 21 21 19V15",
image:"M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3Z M3 17L8.8 11.5L13 15.5L16 13L21 18 M17 8A1.6 1.6 0 1 1 13.8 8A1.6 1.6 0 1 1 17 8",
reset:"M3 4V10H9M3 10A9 9 0 1 1 4.2 16",

fit:"M9 3H4Q3 3 3 4V9 M15 3H20Q21 3 21 4V9 M3 15V20Q3 21 4 21H9 M21 15V20Q21 21 20 21H15",

close:"M6 6 18 18M18 6 6 18",crop:"M6 2V16Q6 18 8 18H22M2 6H16Q18 6 18 8V22",
file:"M5 3H14L19 8V21H5ZM14 3V8H19M9 12H15M9 16H15",
};
const icon=name=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>',ic=n=>'<i>'+icon(n)+'</i>';
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const button=(key,title,img=key,label='',cl='')=>'<button data-action="'+key+'" class="'+cl+'" title="'+title+'" aria-label="'+title+'">'+(img?ic(img):'')+label+'</button>';
function jewelFrame(c,w,h,outset=0){
 const r=Math.min(w/2,h*.49)+outset,corner=Math.min(13+outset,r);
 c.beginPath();c.moveTo(-outset,h+outset-corner);
 c.lineTo(-outset,r-outset);c.arc(w/2,r-outset,r,Math.PI,2*Math.PI);
 c.lineTo(w+outset,h+outset-corner);c.arcTo(w+outset,h+outset,w+outset-corner,h+outset,corner);
 c.lineTo(corner-outset,h+outset);c.arcTo(-outset,h+outset,-outset,h+outset-corner,corner);c.closePath()
}
function fineGold(c,x,y,w){
 const g=c.createLinearGradient(x,y,x+w,y+w*.46);
 for(const [at,col] of [[0,'#8d5b19'],[.17,'#d3a965'],[.34,'#a77429'],[.55,'#e2ba76'],[.74,'#b07627'],[.9,'#efcb87'],[1,'#a26821']])g.addColorStop(at,col);
 return g
}
function pinStar(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 c.fillStyle=fineGold(c,-48,-30,105);
 c.fill(new Path2D('M0 -64C6 -15 12 -8 50 0C12 5 6 12 0 64C-6 12 -12 5 -50 0C-12 -8 -6 -15 0 -64Z'));c.restore()
}
function archPortrait(c,l,w,h){
 c.save();jewelFrame(c,w,h,15);c.fillStyle='#fff';c.fill();
 c.strokeStyle=fineGold(c,-20,0,w+30);c.lineWidth=5;c.stroke();
 jewelFrame(c,w,h);c.clip();drawPhoto(c,l,w,h);c.restore();
}
function pearl(c,x,y,r){
 c.save();c.translate(x,y);
 const g=c.createRadialGradient(-.35*r,-.44*r,.03*r,0,0,r);
 for(const [a,k] of [[0,'white'],[.27,'#fffef8'],[.46,'#f4eadc'],[.78,'#c0aa8f'],[.94,'#efdfca'],[1,'#a18151']])g.addColorStop(a,k);
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle='#b38c54';c.lineWidth=.95;c.stroke();c.restore()
}
function necklace(c){
 c.save();c.translate(1000,0);
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  // Two strands taper to the pendant bail, above the logo.
  const curve=x=>146-.16*x-.00072*x*x;
  c.strokeStyle=fineGold(c,0,0,405);c.lineWidth=3.5;
  c.beginPath();c.moveTo(0,146);for(let x=0;x<395;x+=5)c.lineTo(x,curve(x));c.stroke();
  for(let x=17,j=0;x<370;x+=20,j++){
   const y=curve(x);
   if(j%3===0||j<2)pearl(c,x,y,9.5);
   else {c.fillStyle=fineGold(c,x-7,y-5,12);c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill()}
  }
  c.lineWidth=2.8;c.beginPath();c.moveTo(26,127);c.quadraticCurveTo(181,83,291,-4);c.stroke();
  pinStar(c,243,161,39);pinStar(c,216,195,15);
  pinStar(c,855,123,73);pinStar(c,794,79,33);
  pinStar(c,309,722,37);
  c.beginPath();c.moveTo(342,722);c.lineTo(388,722);c.lineWidth=3;c.stroke();
  c.restore()
 }
 c.fillStyle=fineGold(c,-45,130,105);
 c.beginPath();c.ellipse(0,153,12,19,0,0,Math.PI*2);c.fill();
 c.translate(0,166);
 const drop=new Path2D('M0 -3 C-15 23 -36 41 -36 64 A36 36 0 1 0 36 64 C36 41 15 23 0 -3Z');
 c.lineWidth=6;c.strokeStyle=fineGold(c,-40,0,90);c.stroke(drop);c.clip(drop);
 c.fillStyle='#123d2a';c.fillRect(-40,-4,80,110);
 for(const [color,path] of [['#418261','M0 0L-17 59L-36 59Z'],['#256349','M0 0L12 50L-17 59Z'],['#174932','M0 0L36 58L12 50Z'],['#72a88b','M-17 59L-36 59L-30 93Z'],['#0a281d','M-17 59L12 50L21 73L-4 84Z'],['#2d7a59','M36 58 L21 73 L16 99Z'],['#4d916d','M21 73L-4 84L16 99Z'],['#d2eee1','M-32 48L-22 38L-27 56Z']]){
  c.fillStyle=color;c.fill(new Path2D(path))
 }
 c.restore()
}
const ejsBrand=$('#ejsBrand'),art=$('#art'),ctx=art.getContext('2d'),device=$('#device'),modal=$('#modal'),files=$('#file'),nameField=$('#name');
const isPhone=()=>matchMedia('(orientation: portrait), (max-width: 760px), (max-height: 540px)').matches;
const W=2000,H=900,FW=546,FH=676;
const positions=Object.freeze([362,1638]);

const getImage=src=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=src});
function canvas(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
function fill(el){el.style.setProperty('--fill',100*(+el.value-el.min)/(el.max-el.min)+'%')}
let timer;
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function show(title,body,footer='',cls=''){
 modal.className=cls;
 modal.innerHTML='<div class="line modalHead"><h2 id="dialogTitle">'+title+'</h2>'+button('dismiss','Close','close','','sq')+'</div>'+body+(footer?'<footer>'+footer+'</footer>':'');
 modal.showModal()
}
// Only the two source images, their internal crop, and the one name are mutable.
// No customer-controlled geometry, external layers, colours or project imports.
const fresh=img=>({img,fx:.5,fy:.5,mag:1});
let state={photos:[fresh(null),fresh(null)],name:nameField.value},ready=false,busy=false;
const copy=()=>({name:state.name,photos:state.photos.map(p=>({...p}))});
const undo=[],redo=[];
const historyButtons=()=>{$('#undo').disabled=!undo.length||busy;$('#redo').disabled=!redo.length||busy};
function record(old){
 if(!old||old.name===state.name&&old.photos.every((v,i)=>['img','fx','fy','mag'].every(k=>v[k]===state.photos[i][k])))return;
 undo.push(old);redo.length=0;
 while(undo.length>35||new Set(undo.flatMap(v=>v.photos.map(p=>p.img))).size>8)undo.shift();
 historyButtons()
}
function restore(back){
 if(sent||busy||modal.open||dragging||!ready)return;
 endNameEdit();
 const stack=back?undo:redo;if(!stack.length)return;
 (back?redo:undo).push(copy());state=stack.pop();nameField.value=state.name;
 historyButtons();draw()
}
$('#undo').onclick=()=>restore(true);$('#redo').onclick=()=>restore(false);
function geometry(p){
 const w=p.img.width,h=p.img.height;
 const z=Math.max(FW/w,FH/h)*p.mag,dx=FW/z/w,dy=FH/z/h;
 p.fx=clamp(p.fx,dx/2,1-dx/2);p.fy=clamp(p.fy,dy/2,1-dy/2);
 return {w,h,dx,dy}
}
function drawPhoto(c,p,w,h){
 if(!p.img)return;
 const g=geometry(p);
 c.fillStyle=PAPER;c.fillRect(0,0,w,h);
 c.drawImage(p.img,(p.fx-g.dx/2)*g.w,(p.fy-g.dy/2)*g.h,g.dx*g.w,g.dy*g.h,0,0,w,h)
}
// Screen-only artwork. Empty slots contain no bitmap and no printable text.
function drawUploadHint(c,i){
 c.save();
 jewelFrame(c,FW,FH);
 c.clip();
 c.fillStyle='#f2f6f0';c.fillRect(0,0,FW,FH);
 // Light rolling hills along the base of the arch.
 c.save();
 if(i===1){c.translate(FW,0);c.scale(-1,1)}
 c.fillStyle='#e0eade';c.fill(new Path2D('M-10 608Q95 516 210 573T570 554L570 690H-10Z'));
 c.fillStyle='#cfdfd0';c.fill(new Path2D('M-10 652Q163 660 306 584T560 544V690H-10Z'));
 c.restore();
 c.translate(FW/2,FW*.462);
 // Image outline and gold plus sign.
 c.strokeStyle='#315d46';c.lineWidth=12;c.lineJoin='round';c.lineCap='round';
 c.stroke(new Path2D('M47 -76H-67Q-93 -76 -93 -49V47Q-93 74 -67 74H65Q91 74 91 46V-17M-91 36L-38 -14L-4 20L25 -6L91 54'));
 c.fillStyle='#b9883a';c.beginPath();c.arc(-38,-38,13,0,2*Math.PI);c.fill();
 c.fillStyle='#b9893e';c.beginPath();c.arc(88,-73,48,0,2*Math.PI);c.fill();
 c.strokeStyle='#fff';c.lineWidth=10;c.stroke(new Path2D('M88 -98V-48M63 -73H113'));
 c.fillStyle='#254834';c.font='700 72px DM, sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText('Upload',0,161,435);c.fillText('photo',0,241,435);
 c.restore()
}
function updateSlots(){
 const slots=$$('.frame');
 swapButtons.forEach((swap,i)=>{
  const filled=!!state.photos[i].img;
  const item=slots[i],side=i?'right':'left',mode=filled?'filled':'empty';
  if(item.dataset.mode===mode)return;
  item.dataset.mode=mode;item.disabled=false;
  item.title=filled?'Adjust '+side+' photo':'Upload photo to '+side+' frame';
  item.setAttribute('aria-label',item.title);
  swap.title=(filled?'Replace ':'Upload ')+side+' photo';swap.setAttribute('aria-label',swap.title);
  swap.querySelector('i').innerHTML=icon(filled?'image':'upload');
  swap.querySelector('span').textContent=filled?'Replace '+side:swap.title;
  swap.parentElement.classList.toggle('empty',!filled);
  swap.nextElementSibling.hidden=!filled
 });
 $('#nameTarget').title=state.name.trim()?'Edit your name':'Enter your name';
 $('#nameTarget').setAttribute('aria-label',$('#nameTarget').title+' on the cup')
}

function paint(c,showPrompts=false){
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
 c.fillStyle=PAPER;c.fillRect(0,0,W,H);c.imageSmoothingQuality='high';
 necklace(c);
 for(let i=0;i<2;i++){
  c.save();c.translate(positions[i]-FW/2,(H-FH)/2);archPortrait(c,state.photos[i],FW,FH);
  if(showPrompts&&!state.photos[i].img)drawUploadHint(c,i);
  c.restore()
 }
 // Match the fixed 2400 × 1080 print rectangle in lib/ejs-artwork.ts.
 c.drawImage(ejsBrand,72,84,1120,760,920*W/2400,350*H/1080,560*W/2400,380*H/1080);
 const label=state.name.trim()||(showPrompts?'Your name':'');
 if(label){
  c.fillStyle=state.name.trim()?'#133c2a':'#57705f';c.textBaseline='middle';c.textAlign='center';c.font='700 100px Signature, DM, sans-serif';
  const size=Math.min(99,52500/Math.max(1,c.measureText(label).width));
  c.font='700 '+size+'px Signature, DM, sans-serif';
  c.fillText(label,W/2,721,525);
  if(!state.name.trim()){
   c.strokeStyle='#799080';c.lineWidth=4;c.setLineDash([12,10]);c.beginPath();
   c.moveTo(779,791);c.lineTo(1221,791);c.stroke()
  }
 }
 c.restore()
}
let frame=0;
function draw(){
 $('#clearName').hidden=!nameField.value;
 syncSave();if(!ready)return;
 if(frame)cancelAnimationFrame(frame);frame=0;updateSlots();paint(ctx,true);queueLive()
}
function queueDraw(){if(!frame)frame=requestAnimationFrame(draw)}
function finishBitmap(){if(frame)draw()}
function printArtwork(){
 finishBitmap();
 if(state.photos.every(p=>p.img)&&state.name.trim())return art;
 const clean=canvas(art.width,art.height);paint(clean.getContext('2d'));return clean
}
let nameBefore=null;
function endNameEdit(){if(nameBefore){record(nameBefore);nameBefore=null}}
$('#nameTarget').onclick=()=>{nameField.focus();nameField.select()};
nameField.oninput=()=>{
 if(!nameBefore)nameBefore=copy();state.name=nameField.value;
 $('#clearName').hidden=!state.name;syncSave();queueDraw()
};
nameField.onchange=nameField.onblur=endNameEdit;
nameField.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();nameField.blur()}};
$('#clearName').onclick=()=>{
 const old=copy();nameField.value='';state.name='';record(old);draw();nameField.focus()
};
const swapButtons=$$('[data-swap]');
let targetIndex=null,openingPhoto='';
function choose(i,browse=false){
 if(sent||!ready||busy||modal.open||!Number.isInteger(i)||i<0||i>1)return;
 // Keep the phone's normal gallery for photo buttons. Browse files also
 // reaches pictures that the OS does not recognise as images.
 if(browse)files.removeAttribute('accept');else files.accept='image/*';
 targetIndex=i;files.value='';files.click()
}
$('#browse').onclick=()=>{
 if(sent||busy||modal.open||!ready||dragging)return;
 show('Browse files','<p>Choose a frame, then select a picture from your files.</p>',
  button('browse-left','Left photo',null,'Left photo','btn')+button('browse-right','Right photo',null,'Right photo','btn'));
 for(const [i,side] of ['left','right'].entries()){
  modal.querySelector('[data-action="browse-'+side+'"]').onclick=()=>{modal.close();choose(i,true)}
 }
};
function fitPhoto(img,w,h){
 if(!w||!h)throw Error('decode');
 const k=Math.min(1,2300/Math.max(w,h));
 const bitmap=canvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
 const context=bitmap.getContext('2d');
 context.imageSmoothingQuality='high';
 context.drawImage(img,0,0,bitmap.width,bitmap.height);
 // Only retain readable pixels in the print canvas.
 context.getImageData(0,0,1,1);
 return bitmap
}
async function convertPhoto(file){
 if(file.size>128*1024*1024)throw Error('size');
 const worker=new Worker('/cup-assets/photo-worker.js?v=1');
 let expiry,result;
 try{
  result=await new Promise((resolve,reject)=>{
   expiry=setTimeout(()=>reject(Error('timeout')),75000);
   worker.onmessage=e=>resolve(e.data);
   worker.onerror=()=>reject(Error('network'));
   worker.onmessageerror=()=>reject(Error('decode'));
   worker.postMessage(file)
  });
 }finally{clearTimeout(expiry);worker.terminate()}
 if(result.error)throw Error(result.error);
 const {width,height,data}=result;
 const pixels=new ImageData(new Uint8ClampedArray(data.buffer,data.byteOffset,data.byteLength),width,height);
 const k=Math.min(1,2300/Math.max(width,height));
 if(k<1&&typeof createImageBitmap==='function'){
  const bitmap=await createImageBitmap(pixels,{resizeWidth:Math.max(1,Math.round(width*k)),resizeHeight:Math.max(1,Math.round(height*k)),resizeQuality:'high'});
  try{return fitPhoto(bitmap,bitmap.width,bitmap.height)}finally{bitmap.close()}
 }
 const original=canvas(width,height);
 original.getContext('2d').putImageData(pixels,0,0);
 if(k===1)return original;
 try{return fitPhoto(original,width,height)}finally{original.width=0}
}
async function openPhoto(file){
 if(!file.size)throw Error('empty');
 // Let the browser sniff the bytes, including unlabelled downloads and JFIF.
 const url=URL.createObjectURL(file);
 try{
  const img=await getImage(url);
  return fitPhoto(img,img.naturalWidth,img.naturalHeight)
 }catch{
  // Many mobile browsers cannot natively open HEIC, TIFF or camera files.
 }finally{URL.revokeObjectURL(url)}
 const head=String.fromCharCode(...new Uint8Array(await file.slice(0,64).arrayBuffer()));
 if(/^%PDF-|^PK\x03\x04|^\s*(?:<!doctype html|<html)/i.test(head) ||
    (/^(video|audio)\//i.test(file.type)&&!/heic|heix|hevc|hevx|mif1|msf1|avif|avis/.test(head)))throw Error('type');
 return convertPhoto(file)
}
async function replace(i,list){
 if(sent||!ready||busy||modal.open||dragging||!Number.isInteger(i)||i<0||i>1||!list?.length)return;
 const file=list[0];
 if(list.length!==1){toast('Choose one photo for this frame.');return}
 const label=swapButtons[i].querySelector('span'),previous=label.textContent;
 openingPhoto='Opening your '+(i?'right':'left')+' photo…';
 endNameEdit();busy=true;syncSave();historyButtons();swapButtons[i].setAttribute('aria-busy','true');
 label.textContent='Opening…';
 problem.hidden=true;
 try{
  const bitmap=await openPhoto(file);
  endNameEdit();const old=copy();state.photos[i]=fresh(bitmap);record(old);draw();
  if(!state.photos.every(p=>p.img))toast('Tap the photo to adjust it.');
  else $('#toast').classList.remove('show')
 }catch(err){
  const messages={type:'Choose a picture from your photos or files.',empty:'This file is empty. Please download the photo again.',
   size:'This photo is too large to open. Try a smaller copy.',network:'Couldn’t load the photo converter. Check your connection and try again.',
   timeout:'This photo is taking too long to open. Try again or choose a smaller copy.'};
  toast(messages[err.message]||'Couldn’t open this photo. Try a different copy or a screenshot.')
 }finally{
  if(label.textContent==='Opening…')label.textContent=previous;
  openingPhoto='';busy=false;syncSave();swapButtons[i].removeAttribute('aria-busy');historyButtons()
 }
}
files.onchange=()=>{const i=targetIndex;targetIndex=null;replace(i,files.files)};
swapButtons.forEach((el,i)=>el.onclick=()=>choose(i));
function dropIndex(target){
 const el=target?.closest?.('[data-slot],.frame,[data-swap],[data-crop]');
 if(!el)return null;
 return Number(el.dataset.slot??el.dataset.crop??el.dataset.swap)
}
function clearTarget(){$$('.dragging').forEach(el=>el.classList.remove('dragging'))}
document.addEventListener('dragover',e=>{
 if(!e.dataTransfer?.types.includes('Files'))return;
 e.preventDefault();clearTarget();
 const i=dropIndex(e.target);
 if(i===null||modal.open){e.dataTransfer.dropEffect='none';return}
 e.dataTransfer.dropEffect='copy';$$('.frame')[i].classList.add('dragging')
});
document.addEventListener('dragleave',clearTarget);
document.addEventListener('drop',e=>{
 e.preventDefault();clearTarget();if(modal.open)return;
 const i=dropIndex(e.target);if(i!==null)replace(i,e.dataTransfer.files);
 else if(e.dataTransfer.files.length)toast('Drop a photo onto the left or right frame.')
});
document.addEventListener('paste',e=>{
 if(!e.clipboardData?.files.length||modal.open)return;
 e.preventDefault();const i=dropIndex(document.activeElement);
 if(i===null)toast('Choose the left or right photo to replace.');
 else replace(i,e.clipboardData.files)
});
// Pan and pinch alter the sampled rectangle inside an arch, never the arch itself.
let dragging=false;
function bindPhoto(el,i,inside=false){
 const pointers=new Map();let start,prior,changed=false;
 const measure=()=>{
  const [a,b]=pointers.values(),bounds=el.getBoundingClientRect();
  const width=bounds.width*(inside?FW/(FW+44):1),height=bounds.height*(inside?FH/(FH+44):1);
  return {x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,span:b?Math.max(3,Math.hypot(a.x-b.x,a.y-b.y)):0,width,height,midX:bounds.left+bounds.width/2,midY:bounds.top+bounds.height/2}
 };
 function capture(){
  const p=state.photos[i];start={...measure(),...p,...geometry(p)}
 }
 el.onpointerdown=e=>{
  if(!state.photos[i].img||e.button!==0||!ready||busy||pointers.size>=2||!pointers.size&&dragging||modal.open!==inside)return;
  if(!pointers.size){endNameEdit();prior=copy();changed=false;dragging=true}
  el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});capture()
 };
 el.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const t=measure(),p=state.photos[i];
  if(!changed&&!t.span&&Math.hypot(t.x-start.x,t.y-start.y)<3)return;
  changed=true;
  p.mag=clamp(start.mag*(start.span?t.span/start.span:1),1,5);
  const g=geometry(p);
  p.fx=start.fx+((start.x-start.midX)*start.dx-(t.x-t.midX)*g.dx)/t.width;
  p.fy=start.fy+((start.y-start.midY)*start.dy-(t.y-t.midY)*g.dy)/t.height;
  geometry(p);queueDraw();if(inside)paintCrop()
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size){capture();return}
  dragging=false;if(!inside&&changed)record(prior);prior=null
 };
 if(!inside)el.onclick=e=>{if(!state.photos[i].img)choose(i);else if(!changed||e.detail===0)openCrop(i);changed=false};
}
$$('.frame').forEach((el,i)=>bindPhoto(el,i));
$$('.pair [data-crop]').forEach((el,i)=>el.onclick=()=>openCrop(i));
let cropSession=null;
function paintCrop(){
 if(!cropSession)return;
 const p=state.photos[cropSession.i],cv=$('#cropCanvas'),c=cv.getContext('2d');
 c.save();c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/(FW+44),cv.height/(FH+44));c.translate(22,22);
 archPortrait(c,p,FW,FH);c.restore();
 $('#mag').value=Math.round(p.mag*100);fill($('#mag'));$('#magVal').textContent=$('#mag').value+'%'
}
function openCrop(i){
 if(modal.open||!ready||busy||dragging||!state.photos[i].img)return;
 cropSession={i,before:copy()};
 show('Adjust '+(i?'right':'left')+' photo','<p>Drag to reposition, then pinch or use the slider to zoom.</p><canvas aria-label="Photo inside the fixed frame" id="cropCanvas" width="1180" height="1440"></canvas><div class="line"><label for="mag">Zoom</label><span id="magVal"></span></div><input id="mag" type="range" min="100" max="500">',
 '<button id="cropReset">Reset</button>'+button('dismiss','Cancel',null,'Cancel','btn')+button('apply','Apply crop',null,'Apply crop','btn primary'),'cropModal');
 bindPhoto($('#cropCanvas'),i,true);paintCrop();
 $('#mag').oninput=e=>{state.photos[i].mag=+e.target.value/100;paintCrop();queueDraw()};
 $('#cropReset').onclick=()=>{state.photos[i]=fresh(state.photos[i].img);paintCrop();draw()}
}
modal.addEventListener('close',()=>{
 if(cropSession){state=cropSession.before;cropSession=null;dragging=false;draw()}
 modal.innerHTML=''
});
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;const b=modal.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
});
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-action]')?.dataset.action;
 if(k==='dismiss')modal.close();
 if(k==='apply'&&cropSession){record(cropSession.before);cropSession=null;dragging=false;draw();modal.close()}
 if(k==='preview'&&ready&&!modal.open)preview(0)
});
document.addEventListener('keydown',e=>{
 if(modal.open||document.activeElement===nameField)return;
 const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)){e.preventDefault();restore(k==='z'&&!e.shiftKey)}
});
// The editor already fills the viewport. Hiding browser controls requires a tap.
const fullscreen=$('#fullscreen');
if(document.fullscreenEnabled && document.documentElement.requestFullscreen){
 fullscreen.hidden=false;
 const updateFullscreen=()=>{
  const active=!!document.fullscreenElement;
  fullscreen.title=active?'Exit full screen':'Enter full screen';
  fullscreen.setAttribute('aria-label',fullscreen.title);
  fullscreen.querySelector('i').innerHTML=icon(active?'shrink':'expand')
 };
 fullscreen.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch{toast('Full screen is unavailable in this browser.')}
 };
 document.addEventListener('fullscreenchange',updateFullscreen);
}
async function start(){
 await Promise.all([ejsBrand.decode(),document.fonts.load('700 96px Signature'),document.fonts.load('700 20px DM')]);
 ready=true;nameBefore=null;draw();
 $('#browse').disabled=false;
 swapButtons.forEach(el=>el.disabled=false)
}
function boot(){start().catch(()=>toast('The template could not load. Please refresh the page.'))}

// The orthographic model is rendered at 100 px/cm, looking down by 10 degrees.
// Project the 20 cm print onto a cylinder whose radius is 4.07 cm.
// The cylindrical body is shared by all three views. Reflect only the narrow
// ceramic edge to hide the handle when it turns behind the body.
const mugFiles=getImage('/cup-assets/side.webp').then(side=>{
 const body=canvas(1400,1200),c=body.getContext('2d');
 c.drawImage(side,0,0,991,1200,0,0,991,1200);
 c.translate(1200,0);c.scale(-1,1);
 c.drawImage(side,0,0,209,1200,0,0,209,1200);
 return [body,side];
});
const renderMug=(c,centre,side,x,y,angle,resolution=407,texture=art)=>{
 const theta=rad(angle),r=407,eye=rad(10),v=Math.sin(eye),z=Math.cos(eye),s=Math.abs(Math.sin(theta)),sign=Math.sign(theta);
 c.save();c.translate(x,y);
 // Contact shadow on the white studio floor.
 const shadow=(dx,dy,w,h,colour)=>{
  c.save();c.translate(dx,dy);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,colour);g.addColorStop(.64,colour);g.addColorStop(1,'#27233400');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 };
 shadow(41,1078,543,115,'#38314412');shadow(4,1076,433,81,'#24223642');shadow(1,1073,400,71,'#211e2c7a');
 if(s>.51){
  c.save();c.scale(sign,1);
  c.beginPath();c.rect(402,0,370,1050);c.clip();
  // As the handle moves to the rear the visible width and height change.
  c.transform(s,-Math.cos(theta)*v,0,1,0,0);
  c.drawImage(side,1005,0,395,1200,405,0,395,1200);c.restore()
 }
 if(s>.996){
  c.save();c.scale(sign,1);c.drawImage(side,-600,0);c.restore()
 }else c.drawImage(centre,-600,0);
 // Each strip maps to the corresponding arc length on the print.
 c.globalCompositeOperation='multiply';
 const edge=600-(9.375-4.8)*100*z,height=900*z;
 for(let xx=-resolution+1;xx<resolution-1;xx++){
  const t=(xx+.5)/resolution,alpha=Math.asin(t),q=Math.sqrt(1-t*t),u=.5+(theta+alpha)*r/2000;
  if(u>=0&&u<=1){
    let sw=texture.width/2000/q*r/resolution, sx=clamp(u*texture.width-sw*.5,0,texture.width-sw);
    c.drawImage(texture,sx,0,sw,texture.height,xx*r/resolution,edge+q*r*v,r/resolution,height)
  }
 }
 // Studio reflections follow the glaze, independently of the design.
 c.globalCompositeOperation='source-over';
 let gloss=c.createLinearGradient(-r,0,r,0);
 for(let [t,k] of [[0,.02],[.06,.04],[.087,.14],[.109,.09],[.14,.01],[.2,0],[.67,0],[.728,.02],[.749,.11],[.776,.07],[.797,0],[.92,0],[.983,.07],[1,.01]])gloss.addColorStop(t,'rgba(255,255,255,'+k+')');
 c.fillStyle=gloss;c.fillRect(-r+1,143,r*2-2,890);
 c.restore()
};
// Live projection uses the same cylindrical mapping as the full-resolution export.
// Limit repaints to one per animation frame and refresh only the rotated view.
const liveCanvases=$$('.liveMug');
const liveAngles=[-90,0,90],standardAngles=liveAngles.slice();
let liveImages=null,livePending=false,dirtyViews=7;
function queueLive(mask=7){
 dirtyViews|=mask;
 if(!liveImages||livePending)return;
 livePending=true;
 requestAnimationFrame(()=>{
  livePending=false;
  let mask=dirtyViews;dirtyViews=0;
  liveCanvases.forEach((cv,index)=>{
   if(!(mask&(1<<index)))return;
   const radius=isPhone()?(art.width===1200?84:126):202;
   const side=radius*3;
   if(cv.width!==side){cv.width=side;cv.height=side}
   let c=cv.getContext('2d'),angle=liveAngles[index];
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,side,side);
   c.translate(Math.round(side/2-157*Math.sin(rad(angle))*radius/407),0);
   c.scale(radius/407,radius/407);
   renderMug(c,...liveImages,0,14,angle,radius);
  })
 })
}
mugFiles.then(imgs=>{liveImages=imgs;queueLive()}).catch(()=>toast('Unable to load the cup model.'));
function liveAngle(index,angle){
 let a=liveAngles[index]=clamp(Math.round(angle),-112,112),cv=liveCanvases[index];
 cv.setAttribute('aria-valuenow',a);cv.setAttribute('aria-valuetext',a===0?'Centre':Math.abs(a)+' degrees '+(a<0?'left':'right'));
 $('#resetCups').hidden=liveAngles.every((x,i)=>x===standardAngles[i]);queueLive(1<<index)
}
function restoreCups(){standardAngles.forEach((a,i)=>liveAngle(i,a))}
$('#resetCups').onclick=restoreCups;
liveCanvases.forEach((cv,i)=>{
 let pointer=null;
 cv.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();cv.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,angle:liveAngles[i]}};
 cv.onpointermove=e=>{if(pointer?.id!==e.pointerId)return;liveAngle(i,pointer.angle-(e.clientX-pointer.x)*230/cv.clientWidth)};
 cv.onlostpointercapture=()=>pointer=null;
 cv.ondblclick=()=>liveAngle(i,standardAngles[i]);
 cv.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','Enter'].includes(e.key))return;
  e.stopPropagation();e.preventDefault();
  if(e.key==='Enter'&&ready)preview(liveAngles[i]);
  else liveAngle(i,e.key==='Home'?-112:e.key==='End'?112:liveAngles[i]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey?15:5))
 }
});
new ResizeObserver(()=>queueLive()).observe($('.live'));
function drawThree(cv,imgs,angles,texture=art){
 cv.width=3960;cv.height=1440;
 const c=cv.getContext('2d');c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height);
 angles.forEach((a,i)=>renderMug(c,...imgs,1980+(i-1)*1260-158*Math.sin(rad(a)),137,a,407,texture))
}
async function preview(initial=null){
 finishBitmap();
 const [front,side]=await mugFiles;
 show('Cup preview','<div class="viewModes"><button data-angle="all">All views</button><button data-angle="-90">Left</button><button data-angle="0">Centre</button><button data-angle="90">Right</button></div><div class="cupScene"><canvas aria-label="Interactive cup mockup" id="cup"></canvas></div><div class="cupSlide"><input type="range" id="angle" aria-label="Rotate the cup" min="-112" max="112" value="90"><p id="turnTip"></p></div>',button('dismiss','Back to editor',null,'Back to editor','btn')+button('saveView','Save preview','download','Save preview','btn primary'),'previewModal');
 const cv=$('#cup'),control=$('#angle'),tip=$('#turnTip'),buttons=$$('[data-angle]');
 let origin,all=initial===null&&!isPhone(),queued=false;control.value=initial??liveAngles[2];
 function render(texture=art,dest=cv){
  queued=false;if(!modal.contains(cv))return;let angle=+control.value;
  modal.classList.toggle('allViews',all);control.hidden=all;
  tip.textContent=all?'Select a mug to rotate it.':'Drag the mug or use the slider to rotate.';
  for(let btn of buttons)btn.setAttribute('aria-pressed',all?btn.dataset.angle==='all':btn.dataset.angle!=='all'&&+btn.dataset.angle===angle);
  fill(control);
  const width=all?3960:1650;
  if(dest.width!==width||dest===cv&&cv.height!==(all?1440:1350)){dest.width=width;dest.height=all?1440:1350}
  let c=dest.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,dest.width,dest.height);
  if(all)drawThree(dest,[front,side],liveAngles,texture);
  else renderMug(c,front,side,825-152*Math.sin(rad(angle)),82,angle,407,texture)
 }
 function refresh(){if(!queued){queued=true;requestAnimationFrame(()=>render())}}
 function setView(a){all=a==='all';if(!all)control.value=a;render()}
 control.oninput=refresh;
 cv.onpointerdown=e=>{
  if(all){let b=cv.getBoundingClientRect();setView(liveAngles[clamp(Math.floor(3*(e.clientX-b.left)/b.width),0,2)]);return}
  cv.setPointerCapture(e.pointerId);origin={x:e.clientX,a:+control.value}
 };
 cv.onpointermove=e=>{if(!origin)return;control.value=origin.a-(e.clientX-origin.x)*240/cv.clientWidth;refresh()};
 cv.onlostpointercapture=()=>origin=null;
 buttons.forEach(b=>b.onclick=()=>setView(b.dataset.angle));
 const save=$('[data-action=saveView]');
 save.onclick=async()=>{save.disabled=true;try{const output=canvas(1,1);render(printArtwork(),output);saveAs(await getBlob(output,'image/png'),'png',' - Cup preview');tip.textContent='Preview saved as a PNG.'}catch{tip.textContent='Unable to save this preview. Please try again.'}finally{save.disabled=false}};
 render()
}
const enc=s=>new TextEncoder().encode(s);
function saveAs(blob,ext,suffix=''){
 let el=document.createElement('a'),url=URL.createObjectURL(blob);el.href=url;el.download=('EJS Workshop')+suffix+'.'+ext;document.body.append(el);el.click();el.remove();if(!suffix)toast(ext==='pdf'?'PDF ready. Print at actual size (100%).':'PNG ready · 2400 × 1080 px');setTimeout(()=>URL.revokeObjectURL(url),60000)
}
const getBlob=(cv,mime,quality=1)=>new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('Image export failed')),mime,quality));

// Only the two printed crops and the typeset name are sent. The originals stay local.
const saveButton=$('#save'), guide=$('#guide'), problem=$('#failure');
let sent='', requestKey=crypto.randomUUID();
function validName(value){return !!value.trim() && /[\p{L}\p{N}\p{S}]/u.test(value)}
function syncSave(){
 const n=state.photos.filter(p=>p.img).length, named=validName(state.name);
 saveButton.disabled=!ready||busy||n!==2||!named||!!sent;
 if(sent)return;
 if(openingPhoto){guide.textContent=openingPhoto;return}
 const missing=[n===0?'both photos':n===1?'the other photo':'',!named?'your name':''].filter(Boolean);
 guide.textContent=missing.length?'Add '+missing.join(' and ')+' to continue.':'Saving sends your design to EJS for printing.';
}
function patch(x,y,w,h) {
 const crop=canvas(w,h),c=crop.getContext('2d',{alpha:false});
 c.drawImage(art,x,y,w,h,0,0,w,h);
 let url=crop.toDataURL('image/png');
 if(url.length>1880000)url=crop.toDataURL('image/jpeg',.99);
 return url.split(',')[1]
}
saveButton.onclick=async()=>{
 syncSave();if(saveButton.disabled||dragging||modal.open)return;
 endNameEdit();finishBitmap();draw();busy=true;syncSave();historyButtons();
 problem.hidden=true;device.inert=true;saveButton.textContent='Sending design…';
 const timer=new AbortController(),limit=setTimeout(()=>timer.abort(),60000);
 try{
  const receipt=await fetch('/api/ejs-cup?action=submit',{
   method:'POST',headers:{'Content-Type':'application/json','X-Studio':'1'},signal:timer.signal,
   body:JSON.stringify({key:requestKey,name:state.name.trim(),
    photos:[patch(104,132,660,816),patch(1636,132,660,816)], lettering:patch(860,750,680,240)})
  });
  const body=await receipt.json().catch(()=>({}));
  if(!receipt.ok||!/^EJS-[A-F0-9]{10}$/.test(body.reference))throw Error(body.error||'We couldn’t confirm your design. Please try again.');
  sent=body.reference;saveButton.textContent='Design submitted';
  guide.textContent='Reference '+sent;
  $('.editor').inert=true;$('#undo').hidden=$('#redo').hidden=true;
  const next=document.createElement('button');next.id='another';next.textContent='Start a new design';
  next.onclick=()=>location.reload();guide.after(next);
  show('Design received','<p>Your cup design is in the EJS print queue. Keep this reference for your order.</p><strong class="receipt">'+sent+'</strong>',button('dismiss','Done',null,'Done','btn primary'),'confirmation');
 } catch(error){
  problem.textContent=error.name==='TypeError'||error.name==='AbortError'?'Check your connection and try again. Your design is still here.':error.message;
  problem.hidden=false;saveButton.innerHTML=ic('upload')+'Save design';
 }finally{
  clearTimeout(limit);busy=false;device.inert=false;historyButtons();syncSave()
 }
};
boot();
