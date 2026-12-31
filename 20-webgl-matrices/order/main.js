import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationZ, transformPoint, translation } from '/lib/mat4.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const sketch = createSketch(gl);
const rocket = [[-0.25, -0.4], [0.25, -0.4], [0.25, 0.3], [0, 0.75], [-0.25, 0.3]];
const fin = [[-0.45, -0.55], [0.45, -0.55], [0.25, -0.05], [-0.25, -0.05]];

startLoop((time) => {
  const turn = rotationZ(time);
  const move = translation(1.5, 0, 0);
  const left = translation(-2.6, 0, 0);
  const right = translation(1.4, 0, 0);

  function draw(matrix, tint) {
    const send = (points) => points.map((p) => transformPoint(matrix, p));
    sketch.polygon(send(fin), [0.95, 0.75, 0.35]);
    sketch.polygon(send(rocket), tint);
  }
  sketch.line([-0.45, -3], [-0.45, 3], [0.28, 0.3, 0.42], 0.03);
  for (const base of [left, right]) {
    sketch.disk(transformPoint(base, [0, 0]), 0.09, [0.9, 0.92, 1]);
  }
  draw(multiply(left, turn, move), [0.95, 0.45, 0.42]);     // move first, then turn
  draw(multiply(right, move, turn), [0.4, 0.75, 0.95]);     // turn first, then move
  sketch.show([0.12, 0.13, 0.2]);
});
