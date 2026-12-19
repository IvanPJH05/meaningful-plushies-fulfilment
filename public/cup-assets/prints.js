'use strict';
const $=s=>document.querySelector(s);
const sel=new Map(),thumbs=new Map(),pageSize=12;
const stamp=new Intl.DateTimeFormat('en-MY',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
let rows=[],visible=[],page=0,printed=false,sheet=0,timer,busy=false,renderId=0;
const sessionKey='meaningful-plushies-dashboard-session';
function token(){
 try{return JSON.parse(localStorage.getItem(sessionKey))?.token||''}catch{return ''}
}
function message(text){
 clearTimeout(timer);$('#message').hidden=false;$('#message').textContent=text;
 timer=setTimeout(()=>{$('#message').hidden=true},4700)
}
function gate(msg='Sign in to Fulfilment as an administrator, then return to this page.'){
 $('#gate').hidden=false;$('#queue').hidden=true;$('#gateText').textContent=msg;$('#signIn').hidden=false;
 $('#detail').close();$('#cards').replaceChildren();thumbs.clear();sel.clear();rows=[];visible=[];layout()
}
async function api(action,data){
 const key=token();
 if(!key){gate();throw Error('Administrator sign-in required.')}
 const res=await fetch('/api/ejs-cup?action='+action,{method:data?'POST':'GET',cache:'no-store',
  headers:{'x-dashboard-session':key,'x-studio':'1',...(data?{'content-type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
 if(res.status===403||res.status===401||token()!==key){gate();throw Error('Sign in again to open the queue.')}
 if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Could not reach the queue. Please try again.');
 return action.startsWith('image&')?res.blob():res.json();
}
function download(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function layout(){
 const jobs=[...sel.values()],n=jobs.length,pages=Math.max(1,Math.ceil(n/3));
 sheet=Math.max(0,Math.min(sheet,pages-1));
 const selected=visible.filter(row=>sel.has(row.id)).length;
 $('#all').indeterminate=selected>0&&selected<visible.length;
 $('#all').disabled=!visible.length;$('#all').checked=visible.length>0&&selected===visible.length;
 $('#total').textContent=n+(n===1?' design':' designs')+' selected';
 $('#paper').classList.toggle('reverse',$('#mirror').checked);
 [...$('#paper').children].forEach((div,i)=>{
  const row=jobs[sheet*3+i];div.textContent=row?row.reference:String(i+1);
  div.title=row?row.name+' · '+row.reference:'';
  if(row&&thumbs.has(row.id)){
   const img=new Image();img.alt=row.name;img.src=thumbs.get(row.id);div.replaceChildren(img)
  }
 });
 $('#counter').textContent='Sheet '+(sheet+1)+' of '+pages;
 $('#earlier').disabled=sheet===0;$('#later').disabled=sheet>=pages-1;
 $('#clear').disabled=$('#export').disabled=$('#mark').disabled=!n||busy;
 $('#mark').textContent=printed?'Return to print queue':'Mark as printed';
 for(const card of $('#cards').children){
  const chosen=sel.has(card.dataset.id);card.classList.toggle('selected',chosen);
  card.querySelector('input').checked=chosen;
  card.querySelector('.pick').setAttribute('aria-pressed',String(chosen));
 }
}
function draw(){
 const epoch=++renderId,query=$('#find').value.trim().toLowerCase();
 const filtered=rows.filter(row=>row.printed===printed&&[row.name,row.reference].some(v=>v.toLowerCase().includes(query)));
 const pages=Math.ceil(filtered.length/pageSize);
 page=Math.max(0,Math.min(page,pages-1));
 visible=filtered.slice(page*pageSize,(page+1)*pageSize);
 $('#todo b').textContent=rows.filter(r=>!r.printed).length;
 $('#done b').textContent=rows.filter(r=>r.printed).length;
 $('#todo').setAttribute('aria-pressed',String(!printed));$('#done').setAttribute('aria-pressed',String(printed));
 $('#empty').hidden=!!visible.length;
 $('#emptyTitle').textContent=query?'No matches':printed?'No printed designs':'No designs waiting';
 $('#emptyText').textContent=query?'Try another name or reference.':printed?'Jobs you mark as printed will appear here.':'Submitted designs will appear here.';
 $('#range').textContent=filtered.length?((page*pageSize+1)+'–'+(page*pageSize+visible.length)+' of '+filtered.length):'';
 $('#pagination').hidden=pages<2;$('#prev').disabled=!page;$('#next').disabled=page+1>=pages;
 $('#current').textContent='Page '+(page+1)+' of '+pages;
 const cards=$('#cards');cards.replaceChildren();
 for(const row of visible){
  const item=document.createElement('article');item.dataset.id=row.id;
  item.innerHTML='<div class="row"><label><input type="checkbox"><strong dir="auto"></strong></label><button class="view">View</button></div><button class="pick"></button><div class="row"><small></small><small></small></div>';
  const btn=item.querySelector('.pick');
  item.querySelector('strong').textContent=row.name;item.querySelector('strong').title=row.name;
  item.querySelector('small').textContent=row.reference;item.querySelector('small:last-child').textContent=stamp.format(row.at);
  btn.setAttribute('aria-label','Select '+row.reference);item.querySelector('.view').onclick=()=>run(()=>detail(row));
  item.querySelector('input').onchange=btn.onclick=()=>{
   if(sel.has(row.id))sel.delete(row.id);else{sel.set(row.id,row);sheet=Math.floor((sel.size-1)/3)}
   layout()
  };
  cards.append(item)
 }
 function show(){
  if(renderId!==epoch)return;
  for(const card of cards.children){
   const src=thumbs.get(card.dataset.id);if(!src)continue;
   const img=new Image();img.alt='';img.src=src;card.querySelector('.pick').replaceChildren(img)
  }
  layout()
 }
 show();
 const ids=visible.map(r=>r.id).filter(id=>!thumbs.has(id));
 if(ids.length)api('details',{ids}).then(({details})=>{
  for(const d of details)thumbs.set(d.id,'data:image/jpeg;base64,'+d.thumbnail);
  show()
 }).catch(err=>message(err.message));
}
async function run(fn){
 if(busy)return;
 busy=true;$('#queue').inert=true;layout();
 try{await fn()}catch(e){message(e.message||'Check your connection and try again.')}
 finally{busy=false;$('#queue').inert=false;layout()}
}
async function refresh(){
 const res=await api('list');
 rows=res.rows;const available=new Set(rows.filter(r=>r.printed===printed).map(r=>r.id));
 for(const id of sel.keys())if(!available.has(id))sel.delete(id);
 $('#gate').hidden=true;$('#queue').hidden=false;draw()
}
async function detail(row){
 const blob=await api('image&id='+row.id),url=URL.createObjectURL(blob),dialog=$('#detail');
 $('#person').textContent=row.name;$('#ref').textContent=row.reference+' · '+stamp.format(row.at);
 $('#full').src=url;$('#one').onclick=()=>download(blob,row.reference+'-20x9cm.png');
 $('#remove').onclick=async()=>{
  if(!confirm('Permanently delete '+row.reference+' and its artwork?'))return;
  dialog.close();
  await run(async()=>{await api('delete',{ids:[row.id],confirm:row.reference});thumbs.delete(row.id);await refresh();message('Design deleted.')})
 };
 dialog.onclose=()=>{URL.revokeObjectURL(url);$('#full').removeAttribute('src');$('#one').onclick=null};
 dialog.showModal()
}
$('#close').onclick=()=>$('#detail').close();
$('#refresh').onclick=()=>run(refresh);
$('#all').onchange=e=>{for(const r of visible){if(e.target.checked)sel.set(r.id,r);else sel.delete(r.id)}layout()};
$('#clear').onclick=()=>{sel.clear();layout()};
$('#prev').onclick=()=>{page--;draw()};$('#next').onclick=()=>{page++;draw()};
$('#earlier').onclick=()=>{sheet--;layout()};$('#later').onclick=()=>{sheet++;layout()};
$('#mirror').onchange=layout;$('#find').oninput=()=>{page=0;draw()};
for(const key of ['todo','done'])$('#'+key).onclick=()=>{
 if(printed===(key==='done'))return;
 printed=key==='done';page=0;sel.clear();$('#find').value='';draw()
};
$('#mark').onclick=()=>run(async()=>{
 const ids=[...sel.keys()];
 try{for(let i=0;i<ids.length;i+=12)await api('status',{ids:ids.slice(i,i+12),printed:!printed})}
 finally{await refresh()}
 message(printed?'Returned to print queue.':'Marked as printed.')
});
$('#export').onclick=()=>run(async()=>{
 const jobs=[],all=[...sel.values()],mirror=$('#mirror').checked;
 try{
  for(let i=0;i<all.length;i+=3){
   $('#export span').textContent='Preparing '+Math.min(i+3,all.length)+' of '+all.length+'…';
   jobs.push(...await Promise.all(all.slice(i,i+3).map(async row=>{
    const blob=await api('image&id='+row.id);
    return {reference:row.reference,bytes:new Uint8Array(await blob.arrayBuffer())}
   })))
  }
  download(cupPdf(jobs,mirror),'EJS-A4-'+jobs.length+(mirror?'-mirrored':'')+'.pdf');
  message('A4 PDF ready. Print at actual size, then mark the designs as printed.')
 }finally{$('#export span').textContent='Download A4 PDF'}
});
async function openQueue(){
 if(!token())return gate();
 try{await refresh()}catch(err){if($('#signIn').hidden)gate(err.message+' Refresh this page to retry.')}
}
$('#signIn').target='_blank';$('#signIn').rel='noopener';
window.addEventListener('storage',event=>{if(event.key===sessionKey||event.key===null){gate();openQueue()}});
window.addEventListener('pageshow',event=>{if(event.persisted){gate();openQueue()}});
openQueue();
