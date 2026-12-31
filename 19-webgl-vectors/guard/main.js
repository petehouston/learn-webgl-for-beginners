import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';
import { add, distance, dot, normalize, scale, subtract } from '/lib/vec3.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const sketch = createSketch(gl);
const VIEW = Math.cos((35 * Math.PI) / 180);        // 35 degrees to each side
const RANGE = 3.4;
const guards = [[-2.6, -0.8, 0], [2.4, 0.7, 0]];

startLoop((time) => {
  const visitor = [Math.sin(time * 0.7) * 4.2, Math.sin(time * 1.4) * 1.7 - 0.2, 0];
  let seen = false;

  sketch.grid([0.24, 0.3, 0.3]);
  guards.forEach((guard, i) => {
    const angle = Math.sin(time * 0.8 + i * 2) * 1.2 + (i ? Math.PI : 0);
    const look = [Math.cos(angle), Math.sin(angle), 0];
    const toVisitor = normalize(subtract(visitor, guard));

    const inCone = dot(look, toVisitor) > VIEW;
    const near = distance(visitor, guard) < RANGE;
    const alarm = inCone && near;
    seen ||= alarm;

    const half = Math.acos(VIEW);
    const cone = alarm ? [0.75, 0.32, 0.3] : [0.3, 0.42, 0.4];
    sketch.disk(guard, RANGE, cone, angle - half, angle + half);
    sketch.arrow(guard, add(guard, scale(look, 0.9)), [0.95, 0.95, 0.9]);
    sketch.disk(guard, 0.24, [0.35, 0.55, 0.9]);
  });
  sketch.disk(visitor, 0.2, seen ? [1, 0.85, 0.3] : [0.95, 0.95, 0.95]);
  sketch.show([0.17, 0.22, 0.23]);
});
