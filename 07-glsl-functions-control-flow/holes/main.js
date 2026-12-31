import { createProgram } from '/lib/program.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const program = createProgram(gl, `#version 300 es
in vec2 position;
out vec2 place;
void main() {
  place = position;
  gl_Position = vec4(position * vec2(0.5625, 1.0), 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 place;
out vec4 color;
void main() {
  vec2 hole = fract(place * 4.0) - 0.5;
  if (length(hole) < 0.3) discard;
  color = vec4(1.0, 0.8, 0.3, 1.0);
}`);

const cheese = [-1.5, -0.7, 1.5, -0.7, 1.1, 0.75];
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cheese), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.2, 0.35, 0.6, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 3);
