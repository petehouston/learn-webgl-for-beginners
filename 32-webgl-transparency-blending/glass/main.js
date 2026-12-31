import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';
import { distance } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, { distance: 6.5, target: [0, 0.8, 0], pitch: 0.28 });

const glass = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;
uniform vec3 eye;
out vec3 toEye;
out vec3 direction;
void main() {
  vec4 world = model * vec4(position, 1.0);
  gl_Position = projection * view * world;
  toEye = eye - world.xyz;
  direction = mat3(model) * normal;
}`, `#version 300 es
precision highp float;
in vec3 toEye;
in vec3 direction;
uniform vec3 tint;
out vec4 color;
void main() {
  float facing = abs(dot(normalize(direction), normalize(toEye)));
  float edge = pow(1.0 - facing, 3.0);
  float a = 0.4 + edge * 0.4;
  vec3 shine = vec3(1.0) * edge * 0.45;
  color = vec4(tint * a + shine, a);
}`);
const g = getUniforms(gl, glass);

const floor = createMesh(gl, cylinder(3.4, 3.4, 0.2, 64));
const pillar = createMesh(gl, cylinder(0.22, 0.18, 1.5));
const ball = createMesh(gl, sphere(0.36));
const pane = createMesh(gl, box(1.5, 1.7, 0.06));
const panes = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2;
  const tint = [0, 2.1, 4.2].map((shift) => 0.5 + 0.45 * Math.cos(a + shift));
  const at = [Math.sin(a) * 2, 0.9, Math.cos(a) * 2];
  return { at, tint, model: multiply(translation(...at), rotationY(a + 0.5)) };
});

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = 0.6 + time * 0.3;
  const view = orbit.update(delta);
  const lens = perspective(45, aspect, 0.1, 100);

  // 1. Everything solid
  painter.begin(lens, view, [0.93, 0.95, 0.97]);
  painter.draw(floor, translation(0, -0.1, 0), [0.88, 0.86, 0.84]);
  painter.draw(pillar, translation(0, 0.75, 0), [0.95, 0.93, 0.9]);
  painter.draw(ball, translation(0, 1.8, 0), [0.98, 0.7, 0.25]);

  // 2. The glass, from far to near
  gl.useProgram(glass);
  gl.uniformMatrix4fv(g.projection, false, lens);
  gl.uniformMatrix4fv(g.view, false, view);
  gl.uniform3fv(g.eye, orbit.eye);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  panes.sort((a, b) => distance(b.at, orbit.eye) - distance(a.at, orbit.eye));
  for (const { model, tint } of panes) {
    gl.uniformMatrix4fv(g.model, false, model);
    gl.uniform3fv(g.tint, tint);
    pane.draw();
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});
