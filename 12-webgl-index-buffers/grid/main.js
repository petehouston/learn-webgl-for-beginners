import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform float time;
out float height;
void main() {
  float a = sin(length(position - vec2(-0.4, 0.2)) * 9.0 - time * 3.0);
  float b = sin(length(position - vec2(0.6, -0.3)) * 7.0 - time * 2.0);
  height = (a + b) * 0.25 + 0.5;
  vec2 p = position * (0.86 + 0.06 * height);
  p.y += height * 0.06;
  gl_Position = vec4(p, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in float height;
out vec4 color;
void main() {
  vec3 deep = vec3(0.05, 0.2, 0.4);
  vec3 light = vec3(0.55, 0.95, 0.9);
  color = vec4(mix(deep, light, height * height), 1.0);
}`);
const u = getUniforms(gl, program);

const COLUMNS = 80;
const ROWS = 45;
const positions = [];
const indices = [];

for (let row = 0; row <= ROWS; row += 1) {
  for (let column = 0; column <= COLUMNS; column += 1) {
    positions.push((column / COLUMNS) * 2 - 1, (row / ROWS) * 2 - 1);
  }
}
for (let row = 0; row < ROWS; row += 1) {
  for (let column = 0; column < COLUMNS; column += 1) {
    const a = row * (COLUMNS + 1) + column;      // bottom left corner of this cell
    const b = a + 1;                             // bottom right
    const c = a + COLUMNS + 1;                   // top left, one row further
    const d = c + 1;                             // top right
    indices.push(a, b, d, a, d, c);
  }
}
console.log(`${positions.length / 2} corners, ${indices.length / 3} triangles`);

gl.bindVertexArray(gl.createVertexArray());
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

function frame(now) {
  gl.clearColor(0.03, 0.06, 0.12, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.time, now / 1000);
  gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
