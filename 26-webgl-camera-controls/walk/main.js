import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { multiply, translation } from '/lib/mat4.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { add } from '/lib/vec3.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

const tile = createMesh(gl, plane(1.96, 1.96));
const pillar = createMesh(gl, cylinder(0.35, 0.3, 3, 28));
const block = createMesh(gl, box(1, 0.25, 1));
const beam = createMesh(gl, box(0.8, 0.4, 30));
const ball = createMesh(gl, sphere(0.45));
const stand = createMesh(gl, cylinder(0.4, 0.3, 0.9, 6));

const keys = new Set();
addEventListener('keydown', (event) => keys.add(event.code));
addEventListener('keyup', (event) => keys.delete(event.code));
addEventListener('blur', () => keys.clear());

let yaw = 0;
let pitch = 0;
let position = [0, 1.7, 9];
let steps = 0;

canvas.addEventListener('click', () => canvas.requestPointerLock());
addEventListener('mousemove', (event) => {
  if (document.pointerLockElement !== canvas) return;
  yaw -= event.movementX * 0.0025;
  pitch = Math.max(-1.5, Math.min(1.5, pitch - event.movementY * 0.0025));
});

function walk(delta) {
  const down = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  let ahead = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
  let side = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  const long = Math.hypot(ahead, side);
  if (long === 0) return;
  ahead *= (3.5 * delta) / long;
  side *= (3.5 * delta) / long;
  const x = position[0] - Math.sin(yaw) * ahead + Math.cos(yaw) * side;
  const z = position[2] - Math.cos(yaw) * ahead - Math.sin(yaw) * side;
  position = [Math.max(-4, Math.min(4, x)), 1.7, Math.max(-14, Math.min(12, z))];
  steps += delta * 9;
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  walk(delta);
  const eye = add(position, [0, Math.sin(steps) * 0.04, 0]);
  const flat = Math.cos(pitch);
  const look = [-Math.sin(yaw) * flat, Math.sin(pitch), -Math.cos(yaw) * flat];
  const view = lookAt(eye, add(eye, look));
  painter.begin(perspective(65, aspect, 0.05, 100), view, [0.98, 0.8, 0.62]);

  for (let x = -3; x <= 3; x += 1) {
    for (let z = -8; z <= 7; z += 1) {
      const tint = (x + z) % 2 ? [0.72, 0.5, 0.42] : [0.9, 0.78, 0.66];
      painter.draw(tile, translation(x * 2, 0, z * 2), tint);
    }
  }
  for (const x of [-3, 3]) {
    painter.draw(beam, translation(x, 3.6, -1), [0.85, 0.62, 0.5]);
    for (let z = -14; z <= 12; z += 4) {
      painter.draw(pillar, translation(x, 1.6, z), [0.95, 0.88, 0.8]);
      painter.draw(block, translation(x, 0.125, z), [0.8, 0.65, 0.55]);
      painter.draw(block, translation(x, 3.25, z), [0.8, 0.65, 0.55]);
    }
  }
  const place = translation(0, 0, -6);
  painter.draw(stand, multiply(place, translation(0, 0.45, 0)), [0.6, 0.42, 0.4]);
  const height = 1.5 + Math.sin(time * 2) * 0.1;
  painter.draw(ball, multiply(place, translation(0, height, 0)), [0.35, 0.5, 0.8]);
});
