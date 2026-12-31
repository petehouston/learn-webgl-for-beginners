import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationZ, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder, plane, sphere, torus } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { stencil: true });
const painter = createPainter(gl);
const only = createMaterial(gl, `
uniform vec3 tint;
void main() { color = vec4(tint, 1.0); }`);

const ground = createMesh(gl, plane(60, 60));
const gate = createMesh(gl, cylinder(1.25, 1.25, 0.001, 64));
const frame = createMesh(gl, torus(1.3, 0.14, 64, 18));
const trunk = createMesh(gl, cylinder(0.14, 0.1, 1, 12));
const crown = createMesh(gl, sphere(0.75, 28, 16));
const cactus = createMesh(gl, cylinder(0.2, 0.17, 1.9, 16));
const arm = createMesh(gl, cylinder(0.12, 0.12, 0.6, 14));
const tip = createMesh(gl, sphere(0.17, 16, 10));
const pyramid = createMesh(gl, cylinder(3.2, 0, 3.6, 4));
const sun = createMesh(gl, sphere(1.6, 32, 20));

const spots = Array.from({ length: 26 }, (_, i) => {
  const a = i * 2.4;
  const r = 4 + (i % 9) * 1.3;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

function drawMeadow() {
  painter.draw(ground, translation(0, 0, 0), [0.5, 0.75, 0.42]);
  for (const [x, z] of spots) {
    painter.draw(trunk, translation(x, 0.5, z), [0.5, 0.35, 0.27]);
    painter.draw(crown, translation(x, 1.5, z), [0.3, 0.6, 0.36]);
  }
}

function drawDesert() {
  painter.draw(ground, translation(0, 0, 0), [0.95, 0.72, 0.45]);
  painter.draw(sun, translation(-5, 5.5, -24), [1.7, 1.3, 0.8]);
  painter.draw(pyramid, translation(3.4, 1.75, -13), [0.9, 0.62, 0.4]);
  painter.draw(pyramid, translation(-5.5, 1.2, -16), [0.85, 0.57, 0.38]);
  for (const [x, z] of spots) {
    if (z > 1) continue;
    painter.draw(cactus, translation(x, 0.9, z), [0.35, 0.55, 0.35]);
    painter.draw(tip, translation(x, 1.85, z), [0.35, 0.55, 0.35]);
    const side = multiply(translation(x + 0.3, 1.1, z), rotationZ(Math.PI / 2));
    painter.draw(arm, side, [0.35, 0.55, 0.35]);
    painter.draw(arm, translation(x + 0.55, 1.35, z), [0.35, 0.55, 0.35]);
  }
}

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const eye = [Math.sin(time * 0.5) * 2.6, 1.7, 5.4 - Math.sin(time * 0.35) * 1.2];
  const projection = perspective(50, aspect, 0.05, 100);
  const view = lookAt(eye, [0, 1.35, 0]);
  const upright = multiply(translation(0, 1.4, 0), rotationX(Math.PI / 2));

  painter.begin(projection, view, [0.65, 0.84, 0.96]);
  gl.clear(gl.STENCIL_BUFFER_BIT);
  drawMeadow();
  painter.draw(frame, upright, [0.6, 0.5, 0.85]);

  // 1. The gate writes a 1 where it's visible, and paints the sky of the desert
  gl.enable(gl.STENCIL_TEST);
  gl.stencilFunc(gl.ALWAYS, 1, 0xff);
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
  only.use({ projection, view }, { tint: [0.99, 0.6, 0.45] });
  only.draw(gate, upright);

  // 2. In there, everything starts again at the largest depth
  gl.stencilFunc(gl.EQUAL, 1, 0xff);
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  gl.depthFunc(gl.ALWAYS);
  gl.depthRange(1, 1);
  only.draw(gate, upright, { tint: [0.99, 0.6, 0.45] });
  gl.depthRange(0, 1);
  gl.depthFunc(gl.LESS);

  // 3. The other world, only where there's a 1
  painter.begin(projection, view);
  drawDesert();
  gl.disable(gl.STENCIL_TEST);
});
