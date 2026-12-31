import { loadCompressed } from '/lib/ktx2.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
for (const name of ['bricks', 'wood']) {
  const { name: format, bytes } = await loadCompressed(gl, `/textures/${name}-color.ktx2`);
  console.log(name, format, `${(bytes / 1024 / 1024).toFixed(2)} MB`);
}
const plain = (1024 * 1024 * 4 * 4) / 3;                // four bytes per pixel, plus mipmaps
console.log('without compression', `${(plain / 1024 / 1024).toFixed(2)} MB`);
