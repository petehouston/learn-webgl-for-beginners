import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';
import { add, cross, dot, normalize, scale, subtract } from '/lib/vec3.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const sketch = createSketch(gl);

// The normal of a triangle
const corners = [[0, 0, 0], [2, 0.3, 0], [0.4, 0.2, -1.6]];
const a = subtract(corners[1], corners[0]);
const b = subtract(corners[2], corners[0]);
const normal = normalize(cross(a, b));
console.log('normal:', normal.map((v) => v.toFixed(2)).join(', '));
console.log('right angle to a and b:', dot(normal, a).toFixed(2), dot(normal, b).toFixed(2));

startLoop((time) => {
  const turn = time * 0.5 + 0.4;
  // A simple view from above: turn around y, then tilt toward us
  const flat = ([x, y, z]) => [
    (x * Math.cos(turn) + z * Math.sin(turn)) * 1.3,
    (y + (x * Math.sin(turn) - z * Math.cos(turn)) * 0.45) * 1.3 - 0.9
  ];

  for (let i = -3; i <= 3; i += 1) {
    sketch.line(flat([i, 0, -3]), flat([i, 0, 3]), [0.24, 0.26, 0.36], 0.02);
    sketch.line(flat([-3, 0, i]), flat([3, 0, i]), [0.24, 0.26, 0.36], 0.02);
  }
  sketch.polygon(corners.map(flat), [0.32, 0.4, 0.5]);
  sketch.arrow(flat([0, 0, 0]), flat(scale(normal, 2)), [1, 0.82, 0.35], 0.1);
  sketch.arrow(flat([0, 0, 0]), flat(add([0, 0, 0], a)), [0.95, 0.42, 0.4]);
  sketch.arrow(flat([0, 0, 0]), flat(b), [0.4, 0.62, 1]);
  sketch.show([0.11, 0.12, 0.18]);
});
