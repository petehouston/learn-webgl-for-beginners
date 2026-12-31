import { createEffect } from '/lib/effect.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
gl.getExtension('EXT_color_buffer_float');
const values = createFramebuffer(gl, 800, 450, { format: gl.RGBA32F, filter: gl.NEAREST });
const effect = createEffect(gl, `
void main() {
  float d = length(uv - 0.5);
  color = vec4(d, 1.0 / d, sqrt(0.2 - d), 1.0);     // the values that I'd like to know
}`);

effect(values, {});
function probe(x, y) {
  drawInto(gl, values);
  const pixel = new Float32Array(4);
  gl.readPixels(x, values.height - 1 - y, 1, 1, gl.RGBA, gl.FLOAT, pixel);
  return [...pixel].map((value) => value.toFixed(3)).join('  ');
}
console.log(probe(400, 225));
console.log(probe(480, 225));
console.log(probe(700, 225));
