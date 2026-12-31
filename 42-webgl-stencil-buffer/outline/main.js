import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMaterial, standardVertex } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder, lathe, plane, sphere, torus } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { stencil: true });
const painter = createPainter(gl);

// The same shape, moved a bit on the screen
const movedVertex = standardVertex
  .replace('uniform mat4 model;', 'uniform mat4 model; uniform vec2 shift;')
  .replace('place = world.xyz;', 'gl_Position.xy += shift * gl_Position.w;');
const border = createMaterial(gl, `
uniform vec3 tint;
void main() { color = vec4(tint, 1.0); }`, movedVertex);

const board = createMesh(gl, plane(9, 5));
const foot = [[0, 0], [0.45, 0], [0.45, 0.12], [0.36, 0.2], [0.2, 0.45]];
const pieces = [
  createMesh(gl, lathe([...foot, [0.15, 0.85], [0.28, 0.95], [0.26, 1.2], [0, 1.35]])),
  createMesh(gl, lathe([...foot, [0.18, 1.05], [0.34, 1.2], [0.34, 1.5], [0.2, 1.5],
    [0, 1.35]])),
  createMesh(gl, lathe([...foot, [0.13, 0.75], [0.26, 0.85], [0.15, 0.95], [0.3, 1.45],
    [0.12, 1.6], [0.09, 1.75], [0, 1.8]])),
  createMesh(gl, lathe([...foot, [0.14, 0.8], [0.27, 0.92], [0.27, 1.1], [0.12, 1.25],
    [0, 1.28]]))
];

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const projection = perspective(35, aspect, 0.1, 100);
  const turn = multiply(rotationX(0.42), rotationY(Math.sin(time * 0.4) * 0.3));
  const view = multiply(translation(0, -0.6, -8), turn);
  gl.stencilMask(0xff);
  gl.clear(gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.STENCIL_TEST);
  const chosen = Math.floor(time * 1.1) % pieces.length;

  // 1. Everything. The chosen piece leaves a 1
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
  gl.stencilFunc(gl.ALWAYS, 0, 0xff);
  painter.begin(projection, view, [0.27, 0.32, 0.38]);
  painter.draw(board, translation(0, 0, 0), [0.55, 0.42, 0.35]);
  const places = pieces.map((_, i) => translation((i - 1.5) * 1.7, 0, 0));
  pieces.forEach((mesh, i) => {
    gl.stencilFunc(gl.ALWAYS, i === chosen ? 1 : 0, 0xff);
    painter.draw(mesh, places[i], [0.93, 0.88, 0.78]);
  });

  // 2. The thicker shape, only where there's no 1
  gl.stencilFunc(gl.NOTEQUAL, 1, 0xff);
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  gl.disable(gl.DEPTH_TEST);
  border.use({ projection, view }, { tint: [1, 0.75, 0.2] });
  const width = 8 * devicePixelRatio;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const x = (Math.cos(a) * width) / canvas.width;
    const y = (Math.sin(a) * width) / canvas.height;
    border.draw(pieces[chosen], places[chosen], { shift: [x, y] });
  }
  gl.disable(gl.STENCIL_TEST);
});
