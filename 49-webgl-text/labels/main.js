import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationY, transformPoint, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, { distance: 14.5, target: [0, 1.3, 0], pitch: 0.42 });

const ground = createMesh(gl, cylinder(6, 6, 0.3, 72));
const tower = createMesh(gl, box(1, 3.6, 1));
const house = createMesh(gl, box(1.6, 1.2, 1.3));
const roof = createMesh(gl, cylinder(1.2, 0, 0.8, 4));
const lake = createMesh(gl, cylinder(1.5, 1.5, 0.02, 48));
const trunk = createMesh(gl, cylinder(0.1, 0.08, 0.6, 10));
const crown = createMesh(gl, sphere(0.5, 24, 14));

const places = [
  { name: 'Town hall', detail: 'Open until 4 pm', at: [-2.2, 4.1, -1.4] },
  { name: 'Library', detail: '48,000 books', at: [2.6, 2.4, -1.6] },
  { name: 'Lake', detail: '19 °C today', at: [1.2, 0.5, 2.6] },
  { name: 'Park', detail: 'Dogs welcome', at: [-3.2, 1.6, 2.2] }
];
for (const place of places) {
  place.label = document.createElement('div');
  place.label.className = 'label';
  place.label.innerHTML = `<b>${place.name}</b><br>${place.detail}`;
  document.body.append(place.label);
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = time * 0.35;
  const projection = perspective(38, aspect, 0.1, 100);
  const view = orbit.update(delta);
  painter.begin(projection, view, [0.75, 0.87, 0.93]);
  painter.draw(ground, translation(0, -0.15, 0), [0.58, 0.76, 0.48]);
  painter.draw(tower, translation(-2.2, 1.8, -1.4), [0.93, 0.62, 0.45]);
  painter.draw(house, translation(2.6, 0.6, -1.6), [0.95, 0.85, 0.65]);
  const top = multiply(translation(2.6, 1.6, -1.6), rotationY(Math.PI / 4));
  painter.draw(roof, top, [0.7, 0.35, 0.32]);
  painter.draw(lake, translation(1.2, 0.01, 2.6), [0.35, 0.62, 0.85]);
  for (const [x, z] of [[-3.8, 1.8], [-3, 2.8], [-2.5, 1.8], [-4.2, 2.8]]) {
    painter.draw(trunk, translation(x, 0.3, z), [0.5, 0.36, 0.28]);
    painter.draw(crown, translation(x, 0.95, z), [0.3, 0.58, 0.36]);
  }

  // From the world to the page
  const camera = multiply(projection, view);
  for (const { at, label } of places) {
    const [x, y, z] = transformPoint(camera, at);
    const left = ((x + 1) / 2) * canvas.clientWidth;
    const down = ((1 - y) / 2) * canvas.clientHeight;
    label.style.transform = `translate(-50%, -100%) translate(${left}px, ${down}px)`;
    label.style.zIndex = Math.round((1 - z) * 10000);
    label.hidden = z > 1;
  }
});
