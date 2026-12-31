import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { multiply, translation } from '/lib/mat4.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, lathe, plane, sphere } from '/lib/shapes.js';
import { createPainter } from '/lib/painter.js';

const gl = document.querySelector('#canvas').getContext('webgl2');
const painter = createPainter(gl);

const floor = createMesh(gl, plane(1.9, 1.9));
const pawn = createMesh(gl, lathe([[0, 0], [0.55, 0], [0.55, 0.15], [0.25, 0.35],
  [0.16, 0.95], [0.32, 1.05], [0, 1.1]]));
const head = createMesh(gl, sphere(0.28));
const tower = createMesh(gl, cylinder(0.5, 0.42, 2.2));
const cap = createMesh(gl, box(1.1, 0.3, 1.1));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const fov = 50 - Math.cos(time * 0.9) * 40;                          // 10 to 90 degrees
  const distance = 1.5 / Math.tan((fov * Math.PI) / 360);
  const view = translation(0, -1, -distance);
  painter.begin(perspective(fov, aspect, 0.1, 200), view, [0.2, 0.17, 0.25]);

  for (let row = 0; row < 12; row += 1) {
    for (let column = -4; column <= 4; column += 1) {
      const light = (row + column) % 2 === 0;
      const tint = light ? [0.95, 0.88, 0.75] : [0.5, 0.33, 0.3];
      painter.draw(floor, translation(column * 1.9, 0, 1.9 - row * 1.9), tint);
    }
  }
  painter.draw(pawn, translation(0, 0, 0), [0.98, 0.96, 0.9]);
  painter.draw(head, translation(0, 1.3, 0), [0.98, 0.96, 0.9]);
  for (const x of [-5.7, -1.9, 1.9, 5.7]) {
    const place = translation(x, 0, -11.4);
    painter.draw(tower, multiply(place, translation(0, 1.1, 0)), [0.35, 0.3, 0.4]);
    painter.draw(cap, multiply(place, translation(0, 2.3, 0)), [0.35, 0.3, 0.4]);
  }
});
