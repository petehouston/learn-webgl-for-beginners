import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { rotationY, translation, multiply } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { readObj } from '/lib/obj.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, { distance: 6.5, target: [0, 0.8, 0], pitch: 0.35 });

const text = await (await fetch('/models/chair.obj')).text();
const chair = createMesh(gl, readObj(text));
const floor = createMesh(gl, cylinder(2.6, 2.6, 0.1, 64));
console.log('triangles:', chair.count / 3);

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = 0.4 + time * 0.4;
  const projection = perspective(38, aspect, 0.1, 100);
  painter.begin(projection, orbit.update(delta), [0.9, 0.87, 0.82]);
  painter.draw(floor, translation(0, -0.05, 0), [0.8, 0.6, 0.45]);
  const tints = [[0.35, 0.6, 0.6], [0.93, 0.5, 0.38], [0.96, 0.78, 0.4]];
  tints.forEach((tint, i) => {
    const a = (i / 3) * Math.PI * 2;
    const place = translation(Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35);
    painter.draw(chair, multiply(place, rotationY(a + Math.PI)), tint);
  });
});
