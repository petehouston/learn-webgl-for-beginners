import { fitCanvas } from '/lib/canvas.js';
import { createInstances } from '/lib/instances.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { translation } from '/lib/mat4.js';
import { cylinder, grid, join } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, {
  distance: 52, target: [0, 2, 0], pitch: 0.38, near: 5, far: 120
});

const height = (x, z) => Math.sin(x * 0.09) * Math.cos(z * 0.075) * 4.5
  + Math.sin(x * 0.21 + z * 0.17) * 1.2;
const land = createMesh(gl, grid(120, 120, (u, v) => {
  const x = (u - 0.5) * 120;
  const z = (0.5 - v) * 120;
  const normal = normalize([
    height(x - 0.1, z) - height(x + 0.1, z), 0.2, height(x, z - 0.1) - height(x, z + 0.1)
  ]);
  return { position: [x, height(x, z), z], normal };
}));

const lift = (shape, y) => ({
  ...shape, position: shape.position.map((value, i) => (i % 3 === 1 ? value + y : value))
});
const tree = createMesh(gl, join(
  lift(cylinder(0.07, 0.05, 0.5, 5), 0.2), lift(cylinder(0.42, 0, 0.9, 7), 0.75),
  lift(cylinder(0.3, 0, 0.75, 7), 1.25)
));

// Trees only where it isn't too low, and never exactly in rows
const places = [];
const tints = [];
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
while (places.length < 20000 * 4) {
  const x = (random() - 0.5) * 118;
  const z = (random() - 0.5) * 118;
  const y = height(x, z);
  if (y < -2.2 + random() * 1.2) continue;
  places.push(x, y, z, 0.9 + random() * 0.9);
  const warm = random();
  tints.push(0.16 + warm * 0.2, 0.4 + warm * 0.14, 0.24 - warm * 0.06);
}
const forest = createInstances(gl, tree, {
  place: { location: 4, size: 4, data: places },
  tint: { location: 5, size: 3, data: tints }
});
console.log(forest.count, 'trees,', (forest.count * tree.count) / 3, 'triangles, one call');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 4) in vec4 copyPlace;
layout(location = 5) in vec3 copyTint;
uniform mat4 projection;
uniform mat4 view;
uniform float time;
out vec3 direction;
out vec3 tint;
void main() {
  vec3 p = position * copyPlace.w;
  float wind = sin(time * 1.8 + copyPlace.x * 0.25 + copyPlace.z * 0.18);
  p.x += wind * p.y * p.y * 0.035;                       // the top moves, the foot doesn't
  gl_Position = projection * view * vec4(p + copyPlace.xyz, 1.0);
  direction = normal;
  tint = position.y < 0.36 && abs(position.x) < 0.08 ? vec3(0.4, 0.28, 0.2) : copyTint;
  tint *= 0.75 + position.y * 0.3;
}`, `#version 300 es
precision highp float;
in vec3 direction;
in vec3 tint;
out vec4 color;
void main() {
  float sun = max(dot(normalize(direction), normalize(vec3(0.6, 0.6, 0.5))), 0.0);
  color = vec4(tint * (0.65 + sun * 0.75), 1.0);
}`);
const u = getUniforms(gl, program);

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = 0.6 + time * 0.1;
  const projection = perspective(40, aspect, 0.5, 300);
  const view = orbit.update(delta);
  painter.begin(projection, view, [0.75, 0.87, 0.95]);
  painter.draw(land, translation(0, 0, 0), [0.5, 0.65, 0.36]);

  gl.useProgram(program);
  gl.uniformMatrix4fv(u.projection, false, projection);
  gl.uniformMatrix4fv(u.view, false, view);
  gl.uniform1f(u.time, time);
  forest.draw();
});
