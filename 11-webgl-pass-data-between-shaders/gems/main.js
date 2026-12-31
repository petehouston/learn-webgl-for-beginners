import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertex = (word) => `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 3) in vec3 tint;
uniform float shift;
${word} out vec3 mixed;
void main() {
  gl_Position = vec4(position * vec2(0.45, 0.8) + vec2(shift, 0.0), 0.0, 1.0);
  mixed = tint;
}`;
const fragment = (word) => `#version 300 es
precision highp float;
${word} in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
}`;

// Twelve corners around the middle, twelve more on a smaller ring
const positions = [];
const tints = [];
const STEPS = 12;
const shade = (k) => 0.35 + 0.6 * Math.abs(Math.sin(k * 1.9 + 0.6));
function corner(ring, i) {
  const angle = ((i + (ring === 0.55 ? 0.5 : 0)) / STEPS) * Math.PI * 2;
  positions.push(Math.cos(angle) * ring, Math.sin(angle) * ring);
  const s = shade(i + ring * 7);
  tints.push(s * 0.35, s * 0.85, s);
}
for (let i = 0; i < STEPS; i += 1) {
  corner(1, i), corner(1, i + 1), corner(0.55, i);
  corner(0.55, i), corner(1, i + 1), corner(0.55, i + 1);
  corner(0, 0), corner(0.55, i), corner(0.55, i + 1);
}

function attribute(location, size, numbers) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
}
attribute(0, 2, positions);
attribute(3, 3, tints);

gl.clearColor(0.08, 0.07, 0.14, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
[['smooth', -0.5], ['flat', 0.5]].forEach(([word, shift]) => {
  const program = createProgram(gl, vertex(word), fragment(word));
  gl.useProgram(program);
  gl.uniform1f(gl.getUniformLocation(program, 'shift'), shift);
  gl.drawArrays(gl.TRIANGLES, 0, positions.length / 2);
});
