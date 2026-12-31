import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { alpha: false });

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec2 center;
uniform float size;
uniform float aspect;
out vec2 p;
void main() {
  p = position;
  vec2 place = center + position * size;
  gl_Position = vec4(place.x / aspect, place.y, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 p;
uniform vec4 tint;
uniform bool round;
out vec4 color;
void main() {
  float inside = round ? 1.0 - smoothstep(0.97, 1.0, length(p)) : 1.0;
  float a = tint.a * inside;
  color = vec4(tint.rgb * a, a);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, {
  position: [-1, -1, 1, -1, -1, 1, 1, 1], indices: [0, 1, 3, 0, 3, 2]
}, { position: 2 });

const modes = [
  [gl.ONE, gl.ONE_MINUS_SRC_ALPHA],     // normal
  [gl.ONE, gl.ONE],                     // add
  [gl.DST_COLOR, gl.ZERO],              // multiply
  [gl.ONE, gl.ONE_MINUS_SRC_COLOR]      // screen
];
const colors = [[0.95, 0.25, 0.35], [0.2, 0.75, 0.5], [0.25, 0.45, 0.98]];

function draw(x, y, size, tint, round) {
  gl.uniform2f(u.center, x, y);
  gl.uniform1f(u.size, size);
  gl.uniform4fv(u.tint, tint);
  gl.uniform1i(u.round, round);
  square.draw();
}

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.11, 0.11, 0.16, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.aspect, aspect);
  gl.enable(gl.BLEND);
  modes.forEach(([source, destination], i) => {
    const x = (i - 1.5) * 0.86;
    gl.blendFunc(gl.ONE, gl.ZERO);
    draw(x, 0.4, 0.4, [0.13, 0.14, 0.24, 1], false);
    draw(x, -0.4, 0.4, [0.95, 0.92, 0.86, 1], false);
    gl.blendFunc(source, destination);
    for (const y of [0.4, -0.4]) {
      colors.forEach((tint, k) => {
        const a = time * 0.8 + (k / 3) * Math.PI * 2;
        const solid = i === 0 ? 0.7 : 1;
        draw(x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, 0.2, [...tint, solid], true);
      });
    }
  });
});
