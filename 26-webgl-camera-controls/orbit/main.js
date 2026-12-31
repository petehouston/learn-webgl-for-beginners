import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { multiply, rotationX, rotationZ, translation } from '/lib/mat4.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder, lathe, torus } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, {
  distance: 6, target: [0, 0.9, 0], near: 3, far: 12, low: 0.02, high: 1.4
});

const table = createMesh(gl, cylinder(3, 3, 0.2, 64));
const pot = createMesh(gl, lathe([[0, 0], [0.7, 0], [1.05, 0.45], [1.05, 0.8], [0.75, 1.2],
  [0.5, 1.28], [0.5, 1.34], [0.12, 1.5], [0.1, 1.58], [0.16, 1.68], [0, 1.76]], 48));
const handle = createMesh(gl, torus(0.42, 0.08));
const spout = createMesh(gl, cylinder(0.2, 0.1, 1, 24));
const cup = createMesh(gl, lathe([[0, 0], [0.25, 0], [0.42, 0.3], [0.45, 0.55], [0.4, 0.55],
  [0.36, 0.3], [0.2, 0.08], [0, 0.08]], 40));
const saucer = createMesh(gl, lathe([[0, 0], [0.3, 0], [0.7, 0.1], [0.68, 0.13], [0, 0.05]]));

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  painter.begin(perspective(45, aspect, 0.1, 100), orbit.update(delta), [0.95, 0.9, 0.84]);

  const blue = [0.3, 0.55, 0.75];
  const white = [0.97, 0.95, 0.92];
  painter.draw(table, translation(0, -0.1, 0), [0.72, 0.5, 0.36]);
  painter.draw(pot, translation(-0.3, 0, 0), blue);
  painter.draw(handle, multiply(translation(-1.35, 0.7, 0), rotationX(Math.PI / 2)), blue);
  painter.draw(spout, multiply(translation(0.95, 0.85, 0), rotationZ(-0.75)), blue);
  for (const [x, z] of [[1.4, 1.3], [-0.6, 1.95], [1.5, -1.4]]) {
    painter.draw(saucer, translation(x, 0, z), white);
    painter.draw(cup, translation(x, 0.06, z), white);
  }
});
