import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, sphere, torus } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { stencil: true });
const painter = createPainter(gl);
const orbit = createOrbit(canvas, {
  distance: 7.5, target: [0, 0.6, 0], pitch: 0.3, low: 0.05
});

const surface = createMaterial(gl, `
void main() {
  vec2 cell = floor(place.xz * 1.2);
  float light = mod(cell.x + cell.y, 2.0) < 0.5 ? 0.3 : 0.16;
  float flatView = 1.0 - normalize(eye - place).y;
  float cover = mix(0.85, 0.35, flatView * flatView);
  color = vec4(vec3(light, light * 1.05, light * 1.25) * cover, cover);
}`);

const floor = createMesh(gl, cylinder(2.7, 2.7, 0.001, 72));
const cube = createMesh(gl, box(0.8, 0.8, 0.8));
const ball = createMesh(gl, sphere(0.45));
const ring = createMesh(gl, torus(0.6, 0.17));
const post = createMesh(gl, cylinder(0.12, 0.12, 1.6, 24));

function drawThings(time, world) {
  const put = (mesh, tint, ...steps) => painter.draw(mesh, multiply(world, ...steps), tint);
  put(cube, [0.95, 0.5, 0.4], translation(-1.2, 0.4, 0.4), rotationY(0.5));
  const jump = Math.abs(Math.sin(time * 2.6)) * 0.9;
  put(ball, [0.98, 0.8, 0.35], translation(1.2, 0.45 + jump, 0.7));
  put(post, [0.8, 0.82, 0.88], translation(0.1, 0.8, -0.9));
  const turn = multiply(rotationY(time), rotationX(Math.PI / 2));
  put(ring, [0.4, 0.75, 0.75], translation(0.1, 1.9, -0.9), turn);
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = time * 0.3;
  const projection = perspective(42, aspect, 0.1, 100);
  const view = orbit.update(delta);
  const camera = { projection, view, eye: orbit.eye };
  const here = translation(0, 0, 0);

  painter.begin(projection, view, [0.11, 0.12, 0.2]);
  gl.clear(gl.STENCIL_BUFFER_BIT);

  // 1. The floor writes a 1, and nothing else
  gl.enable(gl.STENCIL_TEST);
  gl.stencilFunc(gl.ALWAYS, 1, 0xff);
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
  gl.colorMask(false, false, false, false);
  gl.depthMask(false);
  surface.use(camera);
  surface.draw(floor, here);
  gl.colorMask(true, true, true, true);
  gl.depthMask(true);

  // 2. The world upside down, only where there's a 1
  gl.stencilFunc(gl.EQUAL, 1, 0xff);
  gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  gl.frontFace(gl.CW);
  painter.begin(projection, view);
  drawThings(time, scaling(1, -1, 1));
  gl.frontFace(gl.CCW);
  gl.disable(gl.STENCIL_TEST);

  // 3. The floor itself, half transparent
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  surface.use(camera);
  surface.draw(floor, here);
  gl.disable(gl.BLEND);

  // 4. The real world
  painter.begin(projection, view);
  drawThings(time, here);
});
