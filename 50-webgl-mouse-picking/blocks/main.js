import { fitCanvas } from '/lib/canvas.js';
import { hex } from '/lib/color.js';
import { startLoop } from '/lib/loop.js';
import { multiply, scaling, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box } from '/lib/shapes.js';
import { createRay, hitBox } from '/lib/ray.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, {
  distance: 11, target: [0, 1, 0], pitch: 0.5, yaw: 0.6, low: 0.1
});
const cube = createMesh(gl, box(1, 1, 1));
const colors = ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d'].map(hex);

const blocks = new Map();
const put = (x, y, z, tint) => blocks.set(`${x},${y},${z}`, { at: [x, y, z], tint });
for (let x = -4; x <= 4; x += 1) {
  for (let z = -4; z <= 4; z += 1) {
    put(x, 0, z, (x + z) % 2 ? [0.55, 0.72, 0.45] : [0.6, 0.77, 0.49]);
  }
}
put(0, 1, 0, colors[0]);

let mouse = [0, 0];
let pressed = null;
let lens = null;

function findBlock() {
  const ray = createRay(canvas, lens.projection, lens.view, ...mouse);
  let best = null;
  for (const block of blocks.values()) {
    const hit = hitBox(ray, block.at.map((v) => v - 0.5), block.at.map((v) => v + 0.5));
    if (hit && (!best || hit.distance < best.distance)) best = { ...hit, block };
  }
  return best;
}

canvas.addEventListener('pointermove', (event) => {
  mouse = [event.offsetX, event.offsetY];
});
canvas.addEventListener('pointerdown', () => { pressed = [...mouse]; });
canvas.addEventListener('pointerup', (event) => {
  const moved = Math.hypot(mouse[0] - pressed[0], mouse[1] - pressed[1]);
  if (moved > 5) return;                                 // that was turning, not a click
  const hit = findBlock();
  if (!hit) return;
  const [x, y, z] = hit.block.at;
  if (event.shiftKey) {
    if (y > 0) blocks.delete(`${x},${y},${z}`);
  } else {
    const [nx, ny, nz] = hit.normal;
    put(x + nx, y + ny, z + nz, colors[blocks.size % colors.length]);
  }
});

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  lens = { projection: perspective(40, aspect, 0.1, 100), view: orbit.update(delta) };
  painter.begin(lens.projection, lens.view, [0.78, 0.88, 0.94]);
  for (const { at, tint } of blocks.values()) painter.draw(cube, translation(...at), tint);

  const hit = findBlock();
  if (hit) {                                             // a thin plate on the chosen side
    const [x, y, z] = hit.block.at.map((v, i) => v + hit.normal[i] * 0.51);
    const size = hit.normal.map((v) => (v ? 0.02 : 0.92));
    painter.draw(cube, multiply(translation(x, y, z), scaling(...size)), [1.3, 1.3, 1.2]);
  }
});
