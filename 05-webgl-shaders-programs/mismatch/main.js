import { createProgram } from '/lib/program.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

createProgram(gl, `#version 300 es
in vec2 position;
out vec2 place;
void main() {
  place = position;
  gl_Position = vec4(position, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec3 place;
out vec4 color;
void main() {
  color = vec4(place, 1.0);
}`);
