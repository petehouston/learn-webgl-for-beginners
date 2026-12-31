import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { startLoop } from '/lib/loop.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { alpha: false, preserveDrawingBuffer: true });

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec4 box;
out vec2 local;
void main() {
  local = position;
  gl_Position = vec4((position * box.zw + box.xy) / vec2(16.0 / 9.0, 1.0), 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 local;
uniform vec4 tint;
uniform float roundness;
out vec4 color;
void main() {
  float edge = 1.0 - smoothstep(0.8, 1.0, length(local));
  color = vec4(tint.rgb, tint.a * mix(1.0, edge, roundness));
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, { position: [-1, -1, 1, -1, -1, 1, 1, 1] }, { position: 2 });

gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.useProgram(program);

startLoop((time) => {
  // A thin layer of dark blue instead of gl.clear
  gl.uniform4f(u.box, 0, 0, 2, 1);
  gl.uniform4f(u.tint, 0.05, 0.05, 0.12, 0.06);
  gl.uniform1f(u.roundness, 0);
  square.draw(gl.TRIANGLE_STRIP);

  gl.uniform1f(u.roundness, 1);
  for (let i = 0; i < 7; i += 1) {
    const angle = time * (1.1 + i * 0.13) + i;
    const x = Math.sin(angle * 2) * (0.5 + i * 0.13);
    const y = Math.cos(angle * 3) * (0.35 + i * 0.07);
    gl.uniform4f(u.box, x, y, 0.045, 0.045);
    gl.uniform4f(u.tint, 0.4 + i * 0.09, 0.9 - i * 0.09, 1 - i * 0.05, 1);
    square.draw(gl.TRIANGLE_STRIP);
  }
});
