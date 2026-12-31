import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;    // in pixels
uniform vec2 size;
void main() {
  gl_Position = vec4(position / size * 2.0 - 1.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
uniform vec3 tint;
out vec4 color;
void main() {
  color = vec4(tint, 1.0);
}`);
const u = getUniforms(gl, program);

function thickLine(points, width) {
  const position = [];
  const half = width / 2;

  for (let i = 0; i < points.length - 1; i += 1) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const length = Math.hypot(bx - ax, by - ay);
    const sx = (-(by - ay) / length) * half;      // sideways
    const sy = ((bx - ax) / length) * half;
    position.push(ax - sx, ay - sy, bx - sx, by - sy, ax + sx, ay + sy);
    position.push(ax + sx, ay + sy, bx - sx, by - sy, bx + sx, by + sy);
  }
  for (const [x, y] of points) {
    for (let k = 0; k < 16; k += 1) {
      const a = (k / 16) * Math.PI * 2;
      const b = ((k + 1) / 16) * Math.PI * 2;
      position.push(x, y);
      position.push(x + Math.cos(a) * half, y + Math.sin(a) * half);
      position.push(x + Math.cos(b) * half, y + Math.sin(b) * half);
    }
  }
  return createMesh(gl, { position }, { position: 2 });
}

const visitors = [90, 140, 120, 210, 190, 300, 270, 350];
const sales = [60, 75, 130, 110, 160, 150, 215, 250];
const place = (values) => values.map((v, i) => [80 + i * 92, 50 + v]);

const lines = [
  { mesh: thickLine([[60, 50], [745, 50]], 2), tint: [0.45, 0.5, 0.65] },
  { mesh: thickLine(place(sales), 6), tint: [0.35, 0.8, 0.75] },
  { mesh: thickLine(place(visitors), 12), tint: [1, 0.6, 0.3] }
];

gl.clearColor(0.09, 0.1, 0.16, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.uniform2f(u.size, canvas.width, canvas.height);
for (const { mesh, tint } of lines) {
  gl.uniform3fv(u.tint, tint);
  mesh.draw();
}
