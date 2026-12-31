import { fitCanvas } from '/lib/canvas.js';
import { hex } from '/lib/color.js';
import { createInstances } from '/lib/instances.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const side = 70;
const count = side * side;
const palette = ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51'].map(hex);

const places = new Float32Array(count * 4);
const tints = new Float32Array(count * 3);
const speed = new Float32Array(count);
for (let i = 0; i < count; i += 1) {
  const x = (i % side) - side / 2 + 0.5;
  const z = Math.floor(i / side) - side / 2 + 0.5;
  places.set([x, 0, z, 0.9], i * 4);
}
const cubes = createInstances(gl, createMesh(gl, box(1, 5, 1)), {
  place: { location: 4, size: 4, data: places },
  tint: { location: 5, size: 3, data: tints }
});

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 4) in vec4 copyPlace;
layout(location = 5) in vec3 copyTint;
uniform mat4 projection;
uniform mat4 view;
out vec3 direction;
out vec3 tint;
void main() {
  gl_Position = projection * view * vec4(position * copyPlace.w + copyPlace.xyz, 1.0);
  direction = normal;
  tint = copyTint * (0.75 + position.y * 0.1);
}`, `#version 300 es
precision highp float;
in vec3 direction;
in vec3 tint;
out vec4 color;
void main() {
  float light = 0.6 + 0.5 * max(dot(direction, normalize(vec3(0.4, 0.9, 0.6))), 0.0);
  color = vec4(tint * light, 1.0);
}`);
const u = getUniforms(gl, program);

// Each cube is a weight on a spring, and it pulls at its neighbors
function move(delta) {
  const at = (x, z) => places[(z * side + x) * 4 + 1];
  for (let z = 1; z < side - 1; z += 1) {
    for (let x = 1; x < side - 1; x += 1) {
      const i = z * side + x;
      const around = at(x - 1, z) + at(x + 1, z) + at(x, z - 1) + at(x, z + 1);
      speed[i] += (around - 4 * at(x, z)) * 60 * delta;
      speed[i] *= Math.exp(-0.6 * delta);
    }
  }
  for (let i = 0; i < count; i += 1) {
    places[i * 4 + 1] += speed[i] * delta;
    const level = Math.min(3.999, Math.max(0, places[i * 4 + 1] * 1.1 + 1.6));
    const [a, b] = [palette[Math.floor(level)], palette[Math.floor(level) + 1]];
    for (let k = 0; k < 3; k += 1) tints[i * 3 + k] = a[k] + (b[k] - a[k]) * (level % 1);
  }
}

let next = 0;
startLoop((time, delta) => {
  if (time > next) {                                     // a drop falls somewhere
    next = time + 0.9;
    const x = 12 + Math.floor(Math.abs(Math.sin(time * 5.1)) * (side - 24));
    const z = 12 + Math.floor(Math.abs(Math.cos(time * 3.7)) * (side - 24));
    for (let a = -2; a <= 2; a += 1) {
      for (let b = -2; b <= 2; b += 1) speed[(z + a) * side + x + b] -= 17;
    }
  }
  move(Math.min(delta, 1 / 60));
  cubes.update('place', places);
  cubes.update('tint', tints);

  const aspect = fitCanvas(gl);
  gl.clearColor(0.93, 0.93, 0.9, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);
  gl.uniformMatrix4fv(u.projection, false, perspective(35, aspect, 1, 300));
  const eye = [Math.sin(time * 0.15) * 62, 54, Math.cos(time * 0.15) * 62];
  gl.uniformMatrix4fv(u.view, false, lookAt(eye, [0, -5, 0]));
  cubes.draw();
});
