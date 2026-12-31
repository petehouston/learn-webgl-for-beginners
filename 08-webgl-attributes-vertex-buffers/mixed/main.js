import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 1) in vec3 tint;
out vec3 mixed;

void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  mixed = tint;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;

void main() {
  color = vec4(mixed, 1.0);
}`);

const corners = [
  // x, y, red, green, blue
  [0.75, 0.5, 255, 255, 255], [-0.8, 0.1, 255, 214, 170], [-0.25, -0.12, 255, 190, 140],
  [0.75, 0.5, 235, 130, 90], [-0.25, -0.12, 215, 105, 70], [-0.2, -0.65, 180, 80, 60],
  [0.75, 0.5, 205, 95, 65], [-0.2, -0.65, 170, 70, 55], [-0.02, -0.25, 150, 60, 50],
  [0.75, 0.5, 255, 255, 255], [-0.02, -0.25, 255, 205, 160], [0.3, -0.6, 250, 185, 135]
];

const STRIDE = 12;
const bytes = new ArrayBuffer(corners.length * STRIDE);
const view = new DataView(bytes);
corners.forEach(([x, y, red, green, blue], i) => {
  const start = i * STRIDE;
  view.setFloat32(start, x, true);
  view.setFloat32(start + 4, y, true);
  view.setUint8(start + 8, red);
  view.setUint8(start + 9, green);
  view.setUint8(start + 10, blue);
  view.setUint8(start + 11, 255);
});

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, STRIDE, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, STRIDE, 8);

gl.clearColor(0.12, 0.2, 0.3, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 12);
