import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
canvas.style.touchAction = 'none';
const COUNT = 24;

const program = createProgram(gl, `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0;
  gl_Position = vec4(corner, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
const int COUNT = ${COUNT};
uniform vec2 size;
uniform float time;
uniform vec3 drops[COUNT];       // x, y and the time when it fell
out vec4 color;

void main() {
  vec2 clip = gl_FragCoord.xy / size * 2.0 - 1.0;
  vec2 scale = vec2(size.x / size.y, 1.0);
  float height = 0.0;
  for (int i = 0; i < COUNT; i++) {
    float age = time - drops[i].z;
    if (age < 0.0 || age > 2.5) continue;
    float far = distance(clip * scale, drops[i].xy * scale);
    float front = far - age * 0.7;
    height += sin(front * 45.0) * exp(-front * front * 90.0) * (1.0 - age / 2.5);
  }
  vec2 tile = fract((clip * scale + height * 0.03) * 4.0);
  float line = min(tile.x, tile.y) < 0.05 ? 0.12 : 0.0;
  vec3 water = mix(vec3(0.04, 0.35, 0.5), vec3(0.15, 0.6, 0.7), clip.y * 0.5 + 0.5);
  color = vec4(water + line + max(height, -0.3) * 0.35, 1.0);
}`);
const u = getUniforms(gl, program);

const drops = new Float32Array(COUNT * 3).fill(-100);
let next = 0;
let now = 0;
let last = [9, 9];

canvas.addEventListener('pointermove', (event) => {
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * 2 - 1;
  const y = 1 - ((event.clientY - box.top) / box.height) * 2;
  if (Math.hypot(x - last[0], y - last[1]) < 0.12) return;
  last = [x, y];
  drops.set([x, y, now], next * 3);
  next = (next + 1) % COUNT;
});

startLoop((time) => {
  now = time;
  fitCanvas(gl);
  gl.useProgram(program);
  gl.uniform2f(u.size, canvas.width, canvas.height);
  gl.uniform1f(u.time, time);
  gl.uniform3fv(u.drops, drops);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
});
