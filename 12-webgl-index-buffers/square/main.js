import { createProgram } from '/lib/program.js';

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

const positions = new Float32Array([
  -0.7, -0.7,   // 0: bottom left
  0.7, -0.7,    // 1: bottom right
  0.7, 0.7,     // 2: top right
  -0.7, 0.7     // 3: top left
]);
const tints = new Float32Array([
  0.95, 0.4, 0.45,
  1, 0.75, 0.35,
  0.4, 0.85, 0.7,
  0.4, 0.5, 0.95
]);
const indices = new Uint16Array([
  0, 1, 2,      // first triangle
  0, 2, 3       // second triangle
]);

const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, tints, gl.STATIC_DRAW);
gl.enableVertexAttribArray(3);
gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 0, 0);

gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

gl.clearColor(0.1, 0.1, 0.17, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
