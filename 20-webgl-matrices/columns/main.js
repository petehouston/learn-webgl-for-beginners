import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const sketch = createSketch(gl);

const wall = [[0, 0], [1, 0], [1, 1], [0, 1]];
const roof = [[-0.15, 1], [1.15, 1], [0.5, 1.6]];
const door = [[0.6, 0], [0.85, 0], [0.85, 0.55], [0.6, 0.55]];

// Each entry: first column, second column
const poses = [
  [[1, 0], [0, 1]],            // nothing changes
  [[1.6, 0], [0, 1.6]],        // larger
  [[0.7, 0.7], [-0.7, 0.7]],   // turned by 45 degrees
  [[-1, 0], [0, 1]],           // mirrored
  [[1, 0], [0.8, 1]]           // slanted
];

startLoop((time) => {
  const step = time / 1.6;
  const from = poses[Math.floor(step) % poses.length];
  const to = poses[(Math.floor(step) + 1) % poses.length];
  const t = Math.min(1, (step % 1) * 2);
  const s = t * t * (3 - 2 * t);
  const [a, b] = from.map((column, i) => column.map((v, k) => v + (to[i][k] - v) * s));

  // The matrix at work: x times the first column plus y times the second
  const move = ([x, y]) => [x * a[0] + y * b[0], x * a[1] + y * b[1]];

  sketch.grid([0.86, 0.88, 0.9]);
  sketch.polygon(wall.map(move), [0.98, 0.82, 0.55]);
  sketch.polygon(roof.map(move), [0.82, 0.36, 0.32]);
  sketch.polygon(door.map(move), [0.5, 0.34, 0.26]);
  sketch.arrow([0, 0], move([1, 0]), [0.9, 0.2, 0.25], 0.09);
  sketch.arrow([0, 0], move([0, 1]), [0.15, 0.6, 0.4], 0.09);
  sketch.show([0.95, 0.96, 0.97]);
});
