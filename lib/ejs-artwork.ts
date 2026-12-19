import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { crc32 } from 'node:zlib';

export class Invalid extends Error {}
const frame = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="660" height="816"><path fill="white" d="M2.8 798 V330 A327.6 327.6 0 0 1 658 330 V798 Q658 813.6 642.4 813.6 H18.4 Q2.8 813.6 2.8 798Z"/></svg>');
const mirroredFrame = Buffer.from(frame.toString().replace('<path ','<path transform="translate(660 0) scale(-1 1)" '));

type Design={key:string,name:string,photos:[string,string],lettering:string};
export function validate(data:Design) {
 if(!data || typeof data.name!=='string'||data.name.length>90||!/[\p{L}\p{N}\p{S}]/u.test(data.name)||/[\x00-\x1f\x7f]/.test(data.name))throw new Invalid('Enter your name.');
 if(!Array.isArray(data.photos)||data.photos.length!==2||data.photos.some(x=>!x||typeof x!=='string'))throw new Invalid('Upload both photos.');
 if(typeof data.lettering!=='string'||!data.lettering)throw new Invalid('Enter your name on the design.');
 if(typeof data.key!=='string'||!/^[0-9a-f-]{36}$/.test(data.key))throw new Invalid('Refresh the page and try again.');
}
async function decode(data:string,w:number,h:number,mask?:Buffer){
 const bytes=Buffer.from(data,'base64');
 if(!(bytes.readUInt8(0)===137 && bytes.toString('ascii',1,4)==='PNG') && !(bytes[0]===255&&bytes[1]===216&&bytes[2]===255))throw new Error();
 const bitmap=sharp(bytes,{limitInputPixels:w*h,failOn:'warning'});
 const meta=await bitmap.metadata();
 if(!['jpeg','png'].includes(meta.format)||meta.width!==w||meta.height!==h||(meta.pages||1)!==1)throw new Error();
 const flat=bitmap.flatten({background:'#fff'}).toColourspace('srgb');
 if(mask)return flat.ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
 const raw=await flat.removeAlpha().raw().toBuffer();
 if(!raw.some(p=>p<205))throw new Error();
 return sharp(raw,{raw:{width:w,height:h,channels:3}}).png().toBuffer();
}
// Set 12,000 pixels per metre exactly. Keep the PNG lossless with 8-bit RGB and no alpha.
function density(rgb:Buffer){
 const metric=Buffer.alloc(21);
 metric.writeUInt32BE(9);metric.write('pHYs',4);metric.writeUInt32BE(12000,8);metric.writeUInt32BE(12000,12);
 metric[16]=1;metric.writeUInt32BE(crc32(metric.subarray(4,17)),17);
 const blocks=[rgb.subarray(0,33),metric];
 for(let n=33;n<rgb.length;){
  const end=n+rgb.readUInt32BE(n)+12;
  if(rgb.toString('ascii',n+4,n+8)!=='pHYs')blocks.push(rgb.subarray(n,end));
  n=end;
 }
 return Buffer.concat(blocks);
}
// Normalise the centre mark for new prints and older saved designs without
// replacing the private originals. The photo and name rectangles are disjoint.
const marks=new Map<number,Buffer>();
async function centreMark(divisor:1|5){
 const cached=marks.get(divisor);
 if(cached)return cached;
 const file=await readFile(process.cwd()+'/public/cup-assets/ejs-schoole.webp');
 const mark=await sharp(file).extract({left:72,top:84,width:1120,height:760})
  .resize(560/divisor,380/divisor,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer();
 marks.set(divisor,mark);
 return mark;
}

// A spelling correction uses the exact same 680 x 240 lettering crop as a new
// design. Only the private queue can supply a replacement for an existing print.
export async function printArtwork(source:Buffer,divisor:1|5=1,lettering?:string|null){
 const width=2400/divisor,height=1080/divisor;
 const {data,info}=await sharp(source,{limitInputPixels:width*height})
  .toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true});
 if(info.width!==width||info.height!==height||info.channels!==3)throw new Error('Unexpected cup artwork dimensions');
 const mark=await centreMark(divisor);
 const rowSize=560/divisor*3;
 for(let i=0;i<380/divisor;i++){
  const dest=((350/divisor+i)*width+920/divisor)*3;
  mark.copy(data,dest,i*rowSize,(i+1)*rowSize);
 }
 if(lettering){
  const label=await decode(lettering,680,240);
  const pixels=await sharp(label).resize(680/divisor,240/divisor).removeAlpha().raw().toBuffer();
  const stride=680/divisor*3;
  for(let i=0;i<240/divisor;i++){
   const dest=((750/divisor+i)*width+860/divisor)*3;
   pixels.copy(data,dest,i*stride,(i+1)*stride);
  }
 }
 const png=await sharp(data,{raw:{width,height,channels:3}}).png({palette:false,progressive:false}).toBuffer();
 return divisor===1?density(png):png;
}

let template: Buffer|undefined;
export async function render(data:Design) {
 validate(data);
 let parts;
 try {
  parts=await Promise.all([decode(data.photos[0],660,816,frame),decode(data.photos[1],660,816,mirroredFrame),decode(data.lettering,680,240)]);
 }catch{throw new Invalid('Check that your name and both photos are visible, then try again.')}
 template??=await printArtwork(await readFile(process.cwd()+'/lib/ejs-cup-template.png'));
 const rgb=await sharp(template).composite([
  {input:parts[0],left:104,top:132},{input:parts[1],left:1636,top:132},{input:parts[2],left:860,top:750}
 ]).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const flat=sharp(rgb.data,{raw:rgb.info}).removeAlpha();
 const [png,thumb]=await Promise.all([flat.clone().png({compressionLevel:6,palette:false,progressive:false}).toBuffer(),
  flat.clone().resize(480,216).jpeg({quality:80}).toBuffer()]);
 const art=density(png);
 if(art[24]!==8||art[25]!==2||art.length>4350000)throw new Error('Output format');
 return {art, thumbnail:thumb.toString('base64')};
}
