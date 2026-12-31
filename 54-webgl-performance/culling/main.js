import { fitCanvas } from '/lib/canvas.js';
import { getWalls, isVisible } from '/lib/culling.js';
import { startLoop } from '/lib/loop.js';
import { multiply, scaling, translation, rotationY } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const painter = createPainter(gl);
const house = createMesh(gl, box(1, 1, 1));
const roof = createMesh(gl, cylinder(0.72, 0, 0.6, 4));
const ground = createMesh(gl, box(44, 0.2, 44));
const ray = createMesh(gl, box(1, 1, 1));
const tints = [[0.95, 0.6, 0.42], [0.98, 0.8, 0.5], [0.5, 0.72, 0.8], [0.9, 0.5, 0.5]];

const town = [];
for (let x = -20; x <= 20; x += 2) {
  for (let z = -20; z <= 20; z += 2) {
    if (Math.hypot(x, z) < 3) continue;
    const random = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1;
    town.push({ x, z, tall: 0.7 + random * 1.6, tint: tints[Math.floor(random * 4)] });
  }
}
const label = document.body.appendChild(document.createElement('p'));
label.style.cssText = 'position:fixed;left:24px;top:14px;margin:0;font:700 22px sans-serif';

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const turn = time * 0.5;
  const eye = [0, 1.5, 0];
  const target = [Math.sin(turn), 1.5, Math.cos(turn)];
  const walls = getWalls(multiply(perspective(35, 1.5, 0.1, 19), lookAt(eye, target)));

  const above = lookAt([0, 38, 24], [0, 0, 1.5]);
  painter.begin(perspective(38, aspect, 1, 100), above, [0.86, 0.89, 0.92]);
  painter.draw(ground, translation(0, -0.1, 0), [0.72, 0.77, 0.78]);
  let count = 0;
  for (const { x, z, tall, tint } of town) {
    const seen = isVisible(walls, [x, tall / 2, z], 0.9);
    count += seen ? 1 : 0;
    const paint = seen ? tint : [0.62, 0.67, 0.69];
    painter.draw(house, multiply(translation(x, tall / 2, z), scaling(1, tall, 1)), paint);
    painter.draw(roof, multiply(translation(x, tall + 0.3, z), rotationY(Math.PI / 4)),
      seen ? [0.75, 0.33, 0.3] : [0.56, 0.6, 0.62]);
  }
  const half = Math.atan(Math.tan((35 * Math.PI) / 360) * 1.5);
  for (const side of [-half, half]) {
    const beam = multiply(translation(0, 2.6, 10), scaling(0.16, 0.1, 20));
    painter.draw(ray, multiply(rotationY(turn + side), beam), [1.6, 1.3, 0.2]);
  }
  label.textContent = `${count} of ${town.length} houses are drawn`;
});
