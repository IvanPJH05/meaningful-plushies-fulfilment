'use strict';
// A4 portrait. The PDF embeds original RGB PNG scanlines without downsampling or recompression.
function cupPdf(jobs,mirror=false){
 if(!jobs.length)throw Error('Choose a design.');
 const pt=n=>(n*72/25.4).toFixed(6),encode=s=>new TextEncoder().encode(s);
 const pageCount=Math.ceil(jobs.length/3),pieces=[],offsets=[0];let size=0;
 function add(value){
  const part=typeof value==='string'?encode(value):value;
  pieces.push(part);size+=part.length
 }
 function obj(i,body,stream){
  offsets[i]=size;add(i+' 0 obj\n<< '+body);
  if(stream){
   const length=stream.reduce((sum,x)=>sum+x.length,0);
   add(' /Length '+length+' >>\nstream\n');stream.forEach(add);add('\nendstream');
  }else add(' >>');
  add('\nendobj\n');
 }
 add('%PDF-1.6\n%âãÏÓ\n');
 obj(1,'/Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None /PickTrayByPDFSize true >>');
 obj(2,'/Type /Pages /Count '+pageCount+' /Kids ['+Array.from({length:pageCount},(_,i)=>(4+i*2)+' 0 R').join(' ')+']');
 obj(3,'/Type /Font /Subtype /Type1 /BaseFont /Helvetica');
 const imageBase=4+2*pageCount;
 for(let sheet=0;sheet<pageCount;sheet++){
  let refs='',commands='';const page=4+sheet*2;
  for(let slot=0;slot<3;slot++){
   const i=sheet*3+slot,job=jobs[i];if(!job)break;
   const bottom=198-slot*94.5;
   refs+='/I'+slot+' '+(imageBase+i)+' 0 R ';
   commands+='q '+pt(mirror?-200:200)+' 0 0 '+pt(90)+' '+pt(mirror?205:5)+' '+pt(bottom)+' cm /I'+slot+' Do Q\n';
   // Marks and job references stay in the unprinted gutters. Never mirror the reference.
   commands+='q 0.45 G 0.3 w\n';
   const line=(x,y,u,v)=>{commands+=pt(x)+' '+pt(y)+' m '+pt(u)+' '+pt(v)+' l S\n'};
   for(const y of [bottom,bottom+90]){
    line(3,y,4.6,y);line(205.4,y,207,y);
    const sign=y===bottom?-1:1;
    for(const x of [5,205])line(x,y+sign*.32,x,y+sign*1.95)
   }
   commands+='Q\n';
   if(!/^EJS-[0-9A-F]{10}$/.test(job.reference))throw Error('Invalid reference.');
   commands+='BT /F 6 Tf 0.38 g '+pt(9)+' '+pt(bottom-2.96)+' Td ('+job.reference+') Tj ET\n'
  }
  obj(page,'/Type /Page /Parent 2 0 R /MediaBox [0 0 '+pt(210)+' '+pt(297)+'] /Resources << /XObject << '+refs+'>> /Font << /F 3 0 R >> >> /Contents '+(page+1)+' 0 R');
  obj(page+1,'',[encode(commands)]);
 }
 jobs.forEach(({bytes:b},i)=>{
  const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
  if(v.getUint32(0)!==0x89504e47||v.getUint32(16)!==2400||v.getUint32(20)!==1080||b[24]!==8||b[25]!==2||b[28])throw Error('Unexpected artwork format.');
  const compressed=[];
  for(let n=8;n+12<=b.length;){
   const length=v.getUint32(n),end=n+12+length;
   if(end>b.length)throw Error('Incomplete artwork.');
   if(v.getUint32(n+4)===0x49444154)compressed.push(b.subarray(n+8,end-4));
   n=end
  }
  if(!compressed.length)throw Error('Missing artwork.');
  obj(imageBase+i,'/Type /XObject /Subtype /Image /Width 2400 /Height 1080 /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /FlateDecode /DecodeParms << /Predictor 15 /Columns 2400 /Colors 3 /BitsPerComponent 8 >>',compressed);
 });
 const tail=size;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(x=>add(String(x).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+tail+'\n%%EOF');
 return new Blob(pieces,{type:'application/pdf'});
}
