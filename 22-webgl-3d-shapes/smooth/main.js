import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { add, cross, normalize, subtract } from '/lib/vec3.js';
import { grid } from '/lib/shapes.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform mat4 matrix;
uniform mat4 turn;
out vec3 direction;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  direction = mat3(turn) * normal;
}`, `#version 300 es
precision highp float;
in vec3 direction;
out vec4 color;
void main() {
  float light = max(dot(normalize(direction), normalize(vec3(0.5, 0.7, 0.6))), 0.0);
  color = vec4(vec3(0.95, 0.72, 0.5) * (0.25 + 0.8 * light), 1.0);
}`);
const u = getUniforms(gl, program);

// A pebble: a sphere with dents. Its normals are not known.
const pebble = grid(18, 11, (a, v) => {
  const around = a * Math.PI * 2;
  const up = (v - 0.5) * Math.PI;
  const r = 1 + 0.16 * Math.sin(around * 3 + v * 5) * Math.cos(up) + 0.1 * Math.sin(v * 11);
  return {
    position: [
      r * Math.cos(up) * Math.sin(around), r * 0.8 * Math.sin(up),
      r * Math.cos(up) * Math.cos(around)
    ],
    normal: [0, 0, 0]
  };
});
const corner = (i) => pebble.position.slice(i * 3, i * 3 + 3);

function smoothNormals({ position, indices }) {
  const sums = new Map();
  const key = (i) => corner(i).map((v) => v.toFixed(4)).join();     // the same place
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3);
    const normal = cross(subtract(corner(b), corner(a)), subtract(corner(c), corner(a)));
    for (const k of [a, b, c]) sums.set(key(k), add(sums.get(key(k)) ?? [0, 0, 0], normal));
  }
  const normals = [];
  for (let i = 0; i < position.length / 3; i += 1) {
    normals.push(...normalize(sums.get(key(i))));
  }
  return { position, indices, normal: normals };
}

function flatNormals({ indices }) {
  const flat = { position: [], normal: [] };
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map(corner);
    const normal = normalize(cross(subtract(b, a), subtract(c, a)));
    flat.position.push(...a, ...b, ...c);
    flat.normal.push(...normal, ...normal, ...normal);
  }
  return flat;
}

const meshes = [flatNormals(pebble), smoothNormals(pebble)].map((s) => createMesh(gl, s));
gl.enable(gl.DEPTH_TEST);

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.18, 0.24, 0.3, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  meshes.forEach((mesh, i) => {
    const turn = multiply(rotationX(0.4), rotationY(time * 0.6));
    const side = i === 0 ? -0.85 : 0.85;
    const camera = multiply(scaling(1 / aspect, 1, -0.2), translation(side, 0, 0));
    gl.uniformMatrix4fv(u.matrix, false, multiply(camera, scaling(0.68), turn));
    gl.uniformMatrix4fv(u.turn, false, turn);
    mesh.draw();
  });
});
