import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec2 shift;
out float number;
void main() {
  gl_Position = vec4(position * vec2(0.17, 0.36) + shift, 0.0, 1.0);
  gl_PointSize = 9.0;
  number = float(gl_VertexID);
}`, `#version 300 es
precision highp float;
in float number;
uniform float light;
out vec4 color;
void main() {
  vec3 c = mix(vec3(1.0, 0.75, 0.3), vec3(0.45, 0.6, 1.0), number / 7.0);
  color = vec4(c * light, 1.0);
}`);
const u = getUniforms(gl, program);

// Eight corners in a zigzag
const position = [];
for (let i = 0; i < 8; i += 1) position.push(-1 + (i * 2) / 7, i % 2 ? 0.9 : -0.9);
const zigzag = createMesh(gl, { position }, { position: 2 });

gl.clearColor(0.08, 0.09, 0.15, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);

const modes = [
  gl.POINTS, gl.LINES, gl.LINE_STRIP, gl.LINE_LOOP,
  gl.TRIANGLES, gl.TRIANGLE_STRIP, gl.TRIANGLE_FAN
];
modes.forEach((mode, i) => {
  const row = i < 4 ? 0 : 1;
  const x = row === 0 ? -0.75 + i * 0.5 : -0.5 + (i - 4) * 0.5;
  gl.uniform2f(u.shift, x, row === 0 ? 0.5 : -0.5);
  gl.uniform1f(u.light, 0.7);
  zigzag.draw(mode);
  gl.uniform1f(u.light, 1.2);
  zigzag.draw(gl.POINTS);
});
