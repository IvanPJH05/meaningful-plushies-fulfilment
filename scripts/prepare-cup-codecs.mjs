// Keep the decoders on our own origin. The editor downloads them only when needed.
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const output = resolve('public/cup-assets/codecs');
await mkdir(output, { recursive: true });
const files = {
  'heif.js': 'libheif-js/libheif-wasm/libheif-bundle.js',
  'heif-license.txt': 'libheif-js/LICENSE',
  'magick.js': '@imagemagick/magick-wasm/dist/index.umd.cjs',
  'magick.wasm': '@imagemagick/magick-wasm/dist/x86/magick.wasm',
  'magick-license.txt': '@imagemagick/magick-wasm/LICENSE',
  'magick-notice.txt': '@imagemagick/magick-wasm/NOTICE',
};
await Promise.all(Object.entries(files).map(([to, from]) =>
  copyFile(resolve('node_modules', from), resolve(output, to))));
await writeFile(resolve(output, 'sources.txt'), [
  'libheif-js 1.23.7 (LGPL-3.0), unmodified browser bundle',
  'https://github.com/catdad-experiments/libheif-js/tree/v1.23.7',
  'https://registry.npmjs.org/libheif-js/-/libheif-js-1.23.7.tgz',
  'https://www.gnu.org/licenses/gpl-3.0.txt',
  '@imagemagick/magick-wasm 0.0.47 (Apache-2.0), unmodified browser bundle and WebAssembly',
  'https://github.com/dlemstra/magick-wasm/tree/0.0.47',
  'https://registry.npmjs.org/@imagemagick/magick-wasm/-/magick-wasm-0.0.47.tgz',
  'See heif-license.txt, magick-license.txt and magick-notice.txt for licences and credits.',
].join('\n'));
