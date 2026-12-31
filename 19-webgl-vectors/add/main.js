import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';
import { add, subtract } from '/lib/vec3.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const sketch = createSketch(gl);
const RED = [0.95, 0.42, 0.4];
const BLUE = [0.4, 0.62, 1];
const YELLOW = [1, 0.82, 0.35];

startLoop((time) => {
  const a = [2, 0.6, 0];
  const b = [0.4 + Math.sin(time) * 0.8, 1.5 + Math.cos(time * 1.3) * 0.4, 0];

  sketch.grid([0.2, 0.22, 0.31]);

  const left = [-4, -1.5, 0];
  sketch.arrow(left, add(left, add(a, b)), YELLOW, 0.1);
  sketch.arrow(left, add(left, a), RED);
  sketch.arrow(add(left, a), add(left, add(a, b)), BLUE);

  const right = [1.2, -1.5, 0];
  sketch.arrow(right, add(right, a), RED);
  sketch.arrow(right, add(right, b), BLUE);
  sketch.arrow(add(right, a), add(right, b), YELLOW, 0.1);
  if (time < 0.02) console.log('a + b =', add(a, b), ' b - a =', subtract(b, a));

  sketch.show([0.11, 0.12, 0.18]);
});
