import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { multiply, rotationY, rotationZ, transformPoint, translation } from '/lib/mat4.js';
import { createPainter } from '/lib/painter.js';
import { orthographic, perspective } from '/lib/projection.js';
import { box, cylinder, grid, sphere } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

// The road is a closed curve around the middle
function road(t) {
  const a = t * Math.PI * 2;
  const r = 6 + Math.sin(a * 3) * 1.3;
  return [Math.cos(a) * r, 0.02, Math.sin(a) * r];
}

const sea = createMesh(gl, cylinder(60, 60, 0.1, 48));
const land = createMesh(gl, cylinder(10.5, 9.6, 1, 48));
const street = createMesh(gl, grid(120, 1, (u, v) => {
  const [x, y, z] = road(u);
  const [nx, , nz] = road(u + 0.001);
  const long = Math.hypot(nx - x, nz - z);
  const side = (0.5 - v) * 1.3;
  return {
    position: [x - ((nz - z) / long) * side, y, z + ((nx - x) / long) * side],
    normal: [0, 1, 0]
  };
}));
const body = createMesh(gl, box(0.55, 0.22, 1));
const cabin = createMesh(gl, box(0.46, 0.2, 0.5));
const wheel = createMesh(gl, cylinder(0.13, 0.13, 0.1, 20));
const trunk = createMesh(gl, cylinder(0.1, 0.07, 0.7, 10));
const crown = createMesh(gl, cylinder(0.5, 0, 1.3, 14));
const hill = createMesh(gl, sphere(1, 28, 16));

const trees = Array.from({ length: 46 }, (_, i) => {
  const a = i * 2.4;
  const r = i % 2 ? 8.4 + (i % 5) * 0.24 : 1.5 + (i % 7) * 0.36;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

function drawWorld(time) {
  painter.draw(sea, translation(0, -0.9, 0), [0.35, 0.65, 0.8]);
  painter.draw(land, translation(0, -0.5, 0), [0.58, 0.77, 0.45]);
  painter.draw(street, translation(0, 0, 0), [0.42, 0.42, 0.48]);
  painter.draw(hill, translation(0, -0.3, 0), [0.5, 0.7, 0.42]);
  for (const [x, z] of trees) {
    painter.draw(trunk, translation(x, 0.35, z), [0.5, 0.36, 0.28]);
    painter.draw(crown, translation(x, 1.25, z), [0.25, 0.55, 0.38]);
  }

  const car = carMatrix(time);
  painter.draw(body, multiply(car, translation(0, 0.24, 0)), [0.93, 0.33, 0.28]);
  painter.draw(cabin, multiply(car, translation(0, 0.44, 0.08)), [0.98, 0.93, 0.85]);
  for (const x of [-0.28, 0.28]) {
    for (const z of [-0.32, 0.32]) {
      const place = multiply(car, translation(x, 0.13, z), rotationZ(Math.PI / 2));
      painter.draw(wheel, place, [0.2, 0.2, 0.24]);
    }
  }
}

function carMatrix(time) {
  const t = time * 0.05;
  const [x, y, z] = road(t);
  const [nx, , nz] = road(t + 0.004);
  return multiply(translation(x, y, z), rotationY(Math.atan2(x - nx, z - nz)));
}

const cameras = {
  around: (time) => {
    const a = time * 0.3;
    return lookAt([Math.sin(a) * 17, 9, Math.cos(a) * 17], [0, 0, 0]);
  },
  behind: (time) => {
    const car = carMatrix(time);
    return lookAt(transformPoint(car, [0, 1.5, 3.4]), transformPoint(car, [0, 0.4, -1.5]));
  },
  inside: (time) => {
    const car = carMatrix(time);
    return lookAt(transformPoint(car, [0, 0.62, -0.3]), transformPoint(car, [0, 0.5, -3]));
  }
};
const names = Object.keys(cameras);
let current = 0;
canvas.addEventListener('pointerdown', () => { current = (current + 1) % names.length; });

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const view = cameras[names[current]](time);
  painter.begin(perspective(55, aspect, 0.1, 200), view, [0.75, 0.88, 0.96]);
  drawWorld(time);

  // The map in the corner
  const size = Math.round(canvas.height * 0.36);
  const edge = Math.round(canvas.height * 0.03);
  gl.enable(gl.SCISSOR_TEST);
  gl.viewport(canvas.width - size - edge, edge, size, size);
  gl.scissor(canvas.width - size - edge, edge, size, size);
  const fromAbove = lookAt([0, 20, 0], [0, 0, 0], [0, 0, -1]);
  painter.begin(orthographic(23, 1, 1, 50), fromAbove, [0.2, 0.3, 0.4]);
  drawWorld(time);
  gl.disable(gl.SCISSOR_TEST);
});
