import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
in vec2 position;
out vec2 place;

void main() {
  place = position;
  gl_Position = vec4(position, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 place;
out vec4 color;

void main() {
  float ring = sin(length(place) * 40.0);
  color = vec4(0.5 + ring * 0.5, 0.4, 0.7, 1.0);
}`);

const corners = new Float32Array([-0.8, -0.8, 0.8, -0.8, 0, 0.9]);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
const position = gl.getAttribLocation(program, 'position');
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.09, 0.09, 0.15, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 3);
