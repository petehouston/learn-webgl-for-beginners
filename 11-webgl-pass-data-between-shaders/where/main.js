import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
in vec2 position;
uniform float shift;
out vec2 place;
out float fromVertex;
void main() {
  place = position;
  fromVertex = 1.0 - length(position);
  gl_Position = vec4(position * vec2(0.45, 0.8) + vec2(shift, 0.0), 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 place;
in float fromVertex;
uniform bool perPixel;
out vec4 color;
void main() {
  float light = perPixel ? 1.0 - length(place) : fromVertex;
  color = vec4(mix(vec3(0.1, 0.1, 0.25), vec3(1.0, 0.8, 0.35), clamp(light, 0.0, 1.0)), 1.0);
}`);

// A square made of 3 x 3 small squares
const points = [];
for (let row = 0; row < 3; row += 1) {
  for (let column = 0; column < 3; column += 1) {
    const x0 = -1 + (column * 2) / 3;
    const y0 = -1 + (row * 2) / 3;
    const x1 = x0 + 2 / 3;
    const y1 = y0 + 2 / 3;
    points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
  }
}
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
const position = gl.getAttribLocation(program, 'position');
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.05, 0.05, 0.1, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
[[-0.5, 0], [0.5, 1]].forEach(([shift, perPixel]) => {
  gl.uniform1f(gl.getUniformLocation(program, 'shift'), shift);
  gl.uniform1i(gl.getUniformLocation(program, 'perPixel'), perPixel);
  gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
});
