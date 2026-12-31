import { createProgram } from '/lib/program.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

createProgram(gl, `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
out vec4 color;

void main() {
  float light = 1;
  color = vec4(light, light * 0.5, 0.0, 1.0);
}`);
