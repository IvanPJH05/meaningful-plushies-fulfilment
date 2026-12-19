'use strict';
// One local conversion per worker. Never send a customer's source file anywhere.
// Decoder sources and licences are served alongside the bundles in codecs/.
const root = '/cup-assets/codecs/';
const maxEdge = 2300;
function checkSize(w, h) {
 if (!(w > 0 && h > 0) || w * h > 64000000 || Math.max(w,h) > 32768) throw Error('size');
}

async function readHeif(bytes) {
 importScripts(root + 'heif.js?v=1.23.7');
 const { HeifDecoder } = await self.libheif();
 const decoder = new HeifDecoder();
 const frames = decoder.decode(bytes);
 try {
  const frame = frames.find(f => f.is_primary()) || frames[0];
  if (!frame) throw Error('decode');
  const width = frame.get_width(), height = frame.get_height();
  checkSize(width, height);
  const data = new Uint8ClampedArray(width * height * 4);
  const output = await new Promise(resolve => frame.display({ data, width, height }, resolve));
  if (!output) throw Error('decode');
  return { width, height, data:output.data };
 } finally {
  for (const frame of frames) frame.free();
 }
}

async function readOther(bytes, name) {
 importScripts(root + 'magick.js?v=0.0.47');
 const m = self['magick-wasm'];
 const response = await fetch(root + 'magick.wasm?v=0.0.47');
 if (!response.ok) throw Error('network');
 await m.initializeImageMagick(new Uint8Array(await response.arrayBuffer()));
 const limits = m.ResourceLimits;
 limits.width = limits.height = 32768n;
 limits.area = 64000000n;
 limits.memory = 384n * 1024n * 1024n;
 limits.disk = 0n;
 limits.listLength = 32n;
 // Use the composite/first still for layered, multi-page and animated inputs.
 const settings = new m.MagickReadSettings({ frameIndex: 0, frameCount: 1 });
 // Older Targa files have no signature for format detection.
 if (/\.(tga|vda|icb|vst)$/i.test(name)) settings.format = m.MagickFormat.Tga;
 return m.ImageMagick.read(bytes, settings, image => {
  checkSize(image.width, image.height);
  image.autoOrient();
  if (Math.max(image.width, image.height) > maxEdge) image.resize(maxEdge, maxEdge);
  if (image.colorSpace !== m.ColorSpace.sRGB) image.colorSpace = m.ColorSpace.sRGB;
  const { width, height } = image;
  const data = image.getPixels(p => p.toByteArray(0, 0, width, height, 'RGBA'));
  if (!data) throw Error('decode');
  return { width, height, data };
 });
}

self.onmessage = async ({data:file}) => {
 try {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const header = String.fromCharCode(...bytes.subarray(0, 64));
  const heif = header.slice(4,8) === 'ftyp' && /heic|heix|hevc|hevx|heis|hevs|heim|hevm|mif1|msf1/.test(header) && !/avif|avis/.test(header);
  let result;
  if (heif) {
   try { result = await readHeif(bytes); }
   catch (err) { if (err.message === 'size') throw err; }
  }
  if (!result) result = await readOther(bytes, file.name);
  self.postMessage(result, [result.data.buffer]);
 } catch (err) {
  const error = err.message === 'size' ? 'size' :
   err.name === 'NetworkError' || err.message === 'network' || err.message === 'Failed to fetch' ? 'network' : 'decode';
  self.postMessage({ error });
 }
};
