import { createBlock } from '/lib/block.js';
import { createProgram } from '/lib/program.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const program = createProgram(gl, `#version 300 es
layout(std140) uniform Scene {
  mat4 projection;
  mat4 view;
  vec3 eye;
  float time;
  vec3 toLight;
  float fogDensity;
  vec3 fogColor;
};
void main() {
  gl_Position = projection * view * vec4(eye + toLight + fogColor * fogDensity * time, 1.0);
}`, `#version 300 es
precision highp float;
out vec4 color;
void main() { color = vec4(1.0); }`);

const scene = createBlock(gl, program, 'Scene', 0);
for (const [name, start] of Object.entries(scene.offsets)) {
  console.log(name.padEnd(12), start);
}
console.log('bytes:', scene.bytes);
