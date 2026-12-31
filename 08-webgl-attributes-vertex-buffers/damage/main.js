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

function attribute(location, size, numbers) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  return buffer;
}

// A paper plane: four triangles
const positionBuffer = attribute(0, 2, [
  0.75, 0.5, -0.8, 0.1, -0.25, -0.12,
  0.75, 0.5, -0.25, -0.12, -0.2, -0.65,
  0.75, 0.5, -0.2, -0.65, -0.02, -0.25,
  0.75, 0.5, -0.02, -0.25, 0.3, -0.6
]);
attribute(1, 3, [
  1, 1, 1, 0.85, 0.92, 1, 0.75, 0.85, 1,
  0.6, 0.72, 0.95, 0.45, 0.58, 0.88, 0.35, 0.45, 0.78,
  0.5, 0.62, 0.9, 0.4, 0.5, 0.82, 0.3, 0.4, 0.72,
  1, 1, 1, 0.8, 0.88, 1, 0.7, 0.8, 0.98
]);

gl.clearColor(0.2, 0.55, 0.85, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 4, 0);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 12);
