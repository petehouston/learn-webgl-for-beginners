import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 3) in vec3 tint;
uniform float time;
out vec3 mixed;
flat out int form;
void main() {
  vec2 p = position;
  p.y = mod(p.y + 1.2 - time * (0.12 + 0.1 * tint.r), 2.4) - 1.2;
  p.x += sin(time + position.y * 9.0) * 0.03;
  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = 14.0 + 22.0 * tint.b;
  mixed = tint;
  form = gl_VertexID % 3;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
flat in int form;
out vec4 color;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float far = length(p);
  if (form == 0 && far > 1.0) discard;                     // a disk
  if (form == 1 && (far > 1.0 || far < 0.6)) discard;      // a ring
  if (form == 2) {                                         // a star
    float angle = atan(p.x, -p.y);
    if (far > 0.65 + 0.3 * cos(angle * 5.0)) discard;
  }
  color = vec4(mixed, 1.0);
}`);
const u = getUniforms(gl, program);

const position = [];
const tint = [];
const palette = [[1, 0.8, 0.4], [0.95, 0.4, 0.5], [0.4, 0.8, 0.95], [0.6, 0.5, 1]];
for (let i = 0; i < 90; i += 1) {
  position.push(((i * 0.7549) % 1) * 2 - 1, ((i * 0.5698) % 1) * 2.4 - 1.2);
  tint.push(...palette[(i * i) % 7 % 4]);
}
const confetti = createMesh(gl, { position, tint }, { position: 2 });

function frame(now) {
  gl.clearColor(0.12, 0.1, 0.22, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.time, now / 1000);
  confetti.draw(gl.POINTS);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
