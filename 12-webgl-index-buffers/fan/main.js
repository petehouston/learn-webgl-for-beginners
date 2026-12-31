import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 3) in vec3 tint;
out vec3 mixed;
void main() {
  gl_Position = vec4(position * vec2(0.5625, 1.0), 0.0, 1.0);
  mixed = tint;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
}`);

// A flower: one corner in the middle, the others around it
const PETALS = 9;
const STEPS = PETALS * 16;
const position = [0, 0];
const tint = [1, 0.85, 0.3];
const indices = [];
for (let i = 0; i < STEPS; i += 1) {
  const angle = (i / STEPS) * Math.PI * 2;
  const wave = Math.abs(Math.cos((angle * PETALS) / 2));
  const radius = 0.35 + 0.55 * wave;
  position.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
  tint.push(0.95, 0.25 + wave * 0.3, 0.45 + wave * 0.35);
  indices.push(0, 1 + i, 1 + ((i + 1) % STEPS));
}
const flower = createMesh(gl, { position, tint, indices }, { position: 2 });

gl.clearColor(0.13, 0.25, 0.22, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
flower.draw();
