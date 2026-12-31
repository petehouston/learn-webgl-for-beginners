import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { inverse, transformPoint } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { Node } from '/lib/node.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, sphere } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, {
  distance: 7.5, target: [0, 1.1, 0], yaw: 0.35, pitch: 0.35
});

const orange = [0.98, 0.6, 0.2];
const dark = [0.3, 0.32, 0.38];
const part = (shape, tint, position = [0, 0, 0]) =>
  new Node({ mesh: createMesh(gl, shape), tint, position });

const root = new Node();
root.add(part(box(9, 0.1, 6), [0.62, 0.7, 0.75], [0, -0.05, 0]));
for (const x of [-2, 2]) {
  root.add(part(cylinder(0.75, 0.7, 0.3, 6), [0.85, 0.87, 0.9], [x, 0.15, 0]));
}

// Each joint is a node, and the next one hangs at its end
const base = new Node();
const shoulder = new Node({ position: [0, 0.6, 0] });
const elbow = new Node({ position: [0, 1.5, 0] });
const wrist = new Node({ position: [0, 1.3, 0] });
root.add(base);
base.add(part(cylinder(0.6, 0.5, 0.5), dark, [0, 0.25, 0]), shoulder);
shoulder.add(part(sphere(0.36), dark), elbow);
shoulder.add(part(box(0.3, 1.5, 0.34), orange, [0, 0.75, 0]));
elbow.add(part(sphere(0.28), dark), wrist);
elbow.add(part(box(0.24, 1.3, 0.26), orange, [0, 0.65, 0]));
wrist.add(part(cylinder(0.2, 0.24, 0.2), dark, [0, 0.05, 0]));
const fingers = [-1, 1].map((side) => {
  const finger = part(box(0.08, 0.42, 0.2), dark);
  wrist.add(finger);
  return { finger, side };
});

const parcel = part(box(0.44, 0.44, 0.44), [0.4, 0.7, 0.6], [2, 0.52, 0]);
root.add(parcel);

// [seconds, base, shoulder, elbow, wrist, grip]
const program = [
  [0, 0, -0.2, -0.8, 1.0, 0.36], [1.2, 0, -0.72, -1.54, -0.88, 0.36],
  [1.7, 0, -0.72, -1.54, -0.88, 0.26], [2.7, 0, -0.2, -1.4, -1.5, 0.26],
  [4.2, 3.14159, -0.2, -1.4, -1.5, 0.26],
  [5.2, 3.14159, -0.72, -1.54, -0.88, 0.26], [5.6, 3.14159, -0.72, -1.54, -0.88, 0.36],
  [6.6, 3.14159, -0.2, -0.8, 1.0, 0.36], [8, 0, -0.2, -0.8, 1.0, 0.36]
];

function pose(time) {
  const next = program.findIndex((step) => step[0] > time);
  const [a, b] = [program[next - 1], program[next]];
  const t = (time - a[0]) / (b[0] - a[0]);
  const soft = t * t * (3 - 2 * t);
  return a.map((value, i) => value + (b[i] - value) * soft);
}

function moveTo(node, parent) {
  const place = transformPoint(node.world, [0, 0, 0]);
  node.position = transformPoint(inverse(parent.world), place);
  parent.add(node);
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  const [now, a, b, c, d, grip] = pose(time % 8);
  base.turn([0, 1, 0], a);
  shoulder.turn([0, 0, 1], b);
  elbow.turn([0, 0, 1], c);
  wrist.turn([0, 0, 1], d);
  for (const { finger, side } of fingers) finger.position = [side * grip, 0.32, 0];
  root.update();

  const holding = now > 1.7 && now < 5.2;
  if (holding && parcel.parent === root) moveTo(parcel, wrist);
  if (!holding && parcel.parent === wrist) moveTo(parcel, root);
  if (now < 0.1) parcel.position = [2, 0.52, 0];
  root.update();

  painter.begin(perspective(40, aspect, 0.1, 100), orbit.update(delta), [0.88, 0.93, 0.96]);
  root.each((node) => {
    if (node.mesh) painter.draw(node.mesh, node.world, node.tint);
  });
});
