import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { Node } from '/lib/node.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder, sphere, torus } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, { distance: 15, pitch: 0.55, far: 40 });

const ball = createMesh(gl, sphere(1));
const line = new Map();
const flatRing = createMesh(gl, cylinder(1.9, 1.3, 0.02, 64));

const up = [0, 1, 0];
const spinning = [];

// A planet: an invisible arm that turns, and the ball at its end
function planet(parent, { distance, size, tint, year, day = 1, tilt = 0 }) {
  if (!line.has(distance)) line.set(distance, createMesh(gl, torus(distance, 0.012, 96, 6)));
  const path = new Node({ mesh: line.get(distance), tint: [0.32, 0.34, 0.5] });
  const arm = new Node();
  const place = new Node({ position: [distance, 0, 0] });
  const body = new Node({ mesh: ball, tint, scale: [size, size, size] });
  parent.add(path, arm);
  arm.add(place);
  place.turn([0, 0, 1], tilt).add(body);
  spinning.push([arm, year], [body, day]);
  return place;
}

const root = new Node();
const sun = new Node({ mesh: ball, tint: [1.6, 1.1, 0.4], scale: [1.3, 1.3, 1.3] });
root.add(sun);

planet(root, { distance: 2.3, size: 0.22, tint: [0.75, 0.62, 0.52], year: 1.6 });
planet(root, { distance: 3.4, size: 0.36, tint: [0.93, 0.76, 0.5], year: 1.1 });
const earth = planet(root, {
  distance: 4.8, size: 0.42, tint: [0.3, 0.55, 0.9], year: 0.8, tilt: 0.4
});
planet(earth, { distance: 0.85, size: 0.12, tint: [0.85, 0.85, 0.85], year: 3.2 });
const saturn = planet(root, {
  distance: 7.2, size: 0.7, tint: [0.9, 0.78, 0.58], year: 0.4, tilt: 0.45
});
saturn.add(new Node({ mesh: flatRing, tint: [0.75, 0.65, 0.5] }));
planet(saturn, { distance: 1.9, size: 0.13, tint: [0.7, 0.75, 0.85], year: 2.1 });

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  for (const [node, speed] of spinning) node.turn(up, time * speed);
  root.update();

  painter.begin(perspective(45, aspect, 0.1, 100), orbit.update(delta), [0.07, 0.07, 0.15]);
  root.each((node) => {
    if (node.mesh) painter.draw(node.mesh, node.world, node.tint);
  });
});
