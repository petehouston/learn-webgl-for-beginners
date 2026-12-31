import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { orthographic, perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { createPainter } from '/lib/painter.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

const ground = createMesh(gl, plane(14, 60));
const road = createMesh(gl, plane(3, 60));
const house = createMesh(gl, box(2.2, 2, 2.4));
const roof = createMesh(gl, cylinder(1.9, 0, 1.3, 4));
const trunk = createMesh(gl, cylinder(0.12, 0.09, 1));
const crown = createMesh(gl, sphere(0.6, 16, 10));
const paints = [[0.98, 0.85, 0.65], [0.9, 0.62, 0.5], [0.7, 0.82, 0.85], [0.95, 0.93, 0.88]];

function street() {
  painter.draw(ground, translation(0, 0, -20), [0.55, 0.75, 0.45]);
  painter.draw(road, translation(0, 0.02, -20), [0.5, 0.5, 0.55]);
  for (let i = 0; i < 9; i += 1) {
    for (const side of [-1, 1]) {
      const place = translation(side * 3.6, 0, -i * 4);
      const paint = paints[(i * 3 + side + 1) % 4];
      painter.draw(house, multiply(place, translation(0, 1, 0)), paint);
      const top = multiply(place, translation(0, 2.65, 0), rotationY(Math.PI / 4));
      painter.draw(roof, top, [0.75, 0.35, 0.3]);
      const garden = multiply(place, translation(-side * 1.75, 0, 2));
      painter.draw(trunk, multiply(garden, translation(0, 0.5, 0)), [0.5, 0.36, 0.28]);
      painter.draw(crown, multiply(garden, translation(0, 1.4, 0)), [0.35, 0.62, 0.35]);
    }
  }
}

startLoop((time) => {
  fitCanvas(gl);
  const width = canvas.width / 2;
  const aspect = width / canvas.height;
  const sway = Math.sin(time * 0.6) * 0.35;
  const turn = multiply(rotationX(0.3), rotationY(sway));
  const view = multiply(translation(0, 0, -9), turn, translation(0, -1.2, 0));

  gl.enable(gl.SCISSOR_TEST);
  const lenses = [perspective(50, aspect, 0.1, 100), orthographic(9, aspect, -20, 100)];
  lenses.forEach((lens, i) => {
    gl.viewport(i * width, 0, width - 4, canvas.height);
    gl.scissor(i * width, 0, width - 4, canvas.height);
    painter.begin(lens, view, [0.75, 0.88, 0.96]);
    street();
  });
});
