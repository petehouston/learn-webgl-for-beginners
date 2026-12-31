import { fitCanvas } from '/lib/canvas.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

// The second way to draw: only the number
const idProgram = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
uniform mat4 matrix;
void main() { gl_Position = matrix * vec4(position, 1.0); }`, `#version 300 es
precision highp float;
uniform uint id;
out uint number;
void main() { number = id; }`);
const n = getUniforms(gl, idProgram);
const ids = createFramebuffer(gl, 16, 16, { format: gl.R32UI, filter: gl.NEAREST });

const wall = createMesh(gl, plane(16, 9));
const body = createMesh(gl, box(5.4, 3.3, 1));
const front = createMesh(gl, box(1.24, 0.66, 0.12));
const tray = createMesh(gl, box(1.14, 0.56, 0.9));
const knob = createMesh(gl, sphere(0.09, 20, 12));
const leg = createMesh(gl, cylinder(0.09, 0.13, 0.5, 12));
const tints = [[0.93, 0.45, 0.4], [0.96, 0.75, 0.4], [0.42, 0.68, 0.6], [0.4, 0.55, 0.8]];

const drawers = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  at: [(i % 4) * 1.31 - 1.965, 1.09 - Math.floor(i / 4) * 0.77, 0.5],
  tint: tints[(i * 7 + Math.floor(i / 4)) % 4],
  open: 0,
  goal: 0,
  light: 0
}));

let mouse = null;
let hovered = 0;
canvas.addEventListener('pointermove', (event) => {
  mouse = [event.offsetX, event.offsetY];
});
canvas.addEventListener('pointerleave', () => { mouse = null; });
canvas.addEventListener('click', () => {
  const drawer = drawers.find(({ id }) => id === hovered);
  if (drawer) drawer.goal = drawer.goal ? 0 : 0.75;
});

function pick(camera) {
  if (!mouse) return 0;
  ids.resize(canvas.width, canvas.height);
  drawInto(gl, ids);
  gl.clearBufferuiv(gl.COLOR, 0, [0, 0, 0, 0]);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(idProgram);
  for (const { id, at, open } of drawers) {
    const [x, y, z] = at;
    gl.uniform1ui(n.id, id);
    gl.uniformMatrix4fv(n.matrix, false, multiply(camera, translation(x, y, z + open)));
    front.draw();
  }
  const scale = canvas.width / canvas.clientWidth;
  const x = Math.floor(mouse[0] * scale);
  const y = canvas.height - 1 - Math.floor(mouse[1] * scale);
  const result = new Uint32Array(4);
  gl.readPixels(x, y, 1, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, result);
  drawInto(gl, null);
  return result[0];
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  const projection = perspective(38, aspect, 0.1, 100);
  const view = lookAt([Math.sin(time * 0.4) * 1.6, 0.8, 7.4], [0, -0.1, 0]);
  hovered = pick(multiply(projection, view));
  canvas.style.cursor = hovered ? 'pointer' : 'default';

  painter.begin(projection, view, [0.88, 0.82, 0.76]);
  const upright = multiply(translation(0, 1, -0.55), rotationX(Math.PI / 2));
  painter.draw(wall, upright, [0.9, 0.84, 0.78]);
  painter.draw(body, translation(0, -0.07, 0), [0.52, 0.36, 0.3]);
  for (const x of [-2.4, 2.4]) {
    painter.draw(leg, translation(x, -1.95, 0.2), [0.4, 0.28, 0.24]);
  }
  const part = 1 - Math.exp(-10 * delta);
  for (const drawer of drawers) {
    drawer.open += (drawer.goal - drawer.open) * part;
    drawer.light += ((drawer.id === hovered ? 1 : 0) - drawer.light) * part;
    const [x, y, z] = drawer.at;
    const place = translation(x, y, z + drawer.open);
    painter.draw(tray, multiply(place, translation(0, 0, -0.48)), [0.75, 0.6, 0.48]);
    painter.draw(front, multiply(place, scaling(1 + drawer.light * 0.03)),
      drawer.tint.map((value) => value + drawer.light * 0.18));
    painter.draw(knob, multiply(place, translation(0, 0, 0.12)), [0.98, 0.93, 0.8]);
  }
});
