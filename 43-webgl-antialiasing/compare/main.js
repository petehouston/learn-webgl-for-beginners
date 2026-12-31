import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, rotationZ, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, torus } from '/lib/shapes.js';

const scenes = [...document.querySelectorAll('canvas')].map((canvas) => {
  const gl = canvas.getContext('webgl2', { antialias: canvas.id === 'smooth' });
  return {
    gl,
    painter: createPainter(gl),
    ring: createMesh(gl, torus(1.05, 0.12)),
    cube: createMesh(gl, box(0.9, 0.9, 0.9)),
    stick: createMesh(gl, cylinder(0.025, 0.025, 3.4, 8))
  };
});
console.log('samples:', scenes.map(({ gl }) => gl.getParameter(gl.SAMPLES)).join(' and '));

startLoop((time) => {
  for (const { gl, painter, ring, cube, stick } of scenes) {
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    const view = multiply(translation(0, 0, -5), rotationX(0.5), rotationY(time * 0.3));
    painter.begin(perspective(40, 1, 0.1, 50), view, [0.98, 0.94, 0.86]);
    painter.draw(cube, translation(0, 0, 0), [0.35, 0.5, 0.75]);
    painter.draw(ring, rotationX(0.4), [0.9, 0.35, 0.35]);
    painter.draw(stick, multiply(rotationZ(1.1), rotationX(0.3)), [0.2, 0.2, 0.25]);
  }
});
