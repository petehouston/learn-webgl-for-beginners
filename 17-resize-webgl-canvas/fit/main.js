import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec2 scale;
uniform vec4 box;
out vec2 local;
void main() {
  local = position;
  gl_Position = vec4((position * box.zw + box.xy) * scale, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 local;
uniform vec3 tint;
uniform float hole;
out vec4 color;
void main() {
  float far = length(local);
  if (hole >= 0.0 && (far > 1.0 || far < hole)) discard;
  color = vec4(tint, 1.0);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, { position: [-1, -1, 1, -1, -1, 1, 1, 1] }, { position: 2 });

function shape(x, y, width, height, tint, hole = -1) {
  gl.uniform4f(u.box, x, y, width, height);
  gl.uniform3fv(u.tint, tint);
  gl.uniform1f(u.hole, hole);
  square.draw(gl.TRIANGLE_STRIP);
}

const WIDTH = 1.5;       // half of the width of the drawing
const HEIGHT = 1;        // half of the height

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const zoom = Math.min(aspect / WIDTH, 1 / HEIGHT);   // the tighter side decides

  gl.clearColor(0.16, 0.2, 0.33, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform2f(u.scale, zoom / aspect, zoom);

  shape(0, 0, WIDTH, HEIGHT, [0.55, 0.78, 0.9]);
  shape(0, -0.75, WIDTH, 0.25, [0.45, 0.7, 0.45]);
  shape(0, -0.05, 0.14, 0.55, [0.55, 0.38, 0.28]);
  shape(0, 0.2, 0.66, 0.66, [0.95, 0.95, 0.97], 0.88);
  for (let i = 0; i < 8; i += 1) {
    const angle = time * 0.5 + (i * Math.PI) / 4;
    const tint = i % 2 ? [0.95, 0.75, 0.35] : [0.9, 0.4, 0.4];
    shape(Math.cos(angle) * 0.6, 0.2 + Math.sin(angle) * 0.6, 0.1, 0.1, tint, 0);
  }
  shape(0, 0.2, 0.1, 0.1, [0.3, 0.32, 0.45], 0);
});
