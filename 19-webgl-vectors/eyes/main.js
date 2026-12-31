import { createSketch } from '/lib/sketch.js';
import { startLoop } from '/lib/loop.js';
import { add, length, normalize, scale, subtract } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const sketch = createSketch(gl);

let mouse = [0, 0, 0];
canvas.addEventListener('pointermove', (event) => {
  mouse = sketch.toWorld(event);
});

const eyes = [];
for (let i = 0; i < 13; i += 1) {
  const far = 0.3 + Math.sqrt(i) * 1.15;
  const x = Math.cos(i * 2.4) * far * 1.25;
  const y = Math.sin(i * 2.4) * far * 0.62;
  eyes.push({ center: [x, y, 0], size: 0.36 + ((i * 7) % 5) * 0.05 });
}

startLoop(() => {
  for (const { center, size } of eyes) {
    const way = subtract(mouse, center);                      // target minus start
    const reach = Math.min(length(way), size * 0.5);          // but not out of the eye
    const pupil = add(center, scale(normalize(way), reach));
    sketch.disk(center, size + 0.05, [0.25, 0.45, 0.35]);
    sketch.disk(center, size, [0.98, 0.97, 0.92]);
    sketch.disk(pupil, size * 0.45, [0.2, 0.18, 0.25]);
    sketch.disk(add(pupil, [size * 0.12, size * 0.14, 0]), size * 0.11, [1, 1, 1]);
  }
  sketch.show([0.4, 0.68, 0.5]);
});
