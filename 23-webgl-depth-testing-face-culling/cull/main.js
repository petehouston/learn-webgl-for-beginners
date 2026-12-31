import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { box, torus } from '/lib/shapes.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform mat4 matrix;
out vec3 direction;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  direction = normal;
}`, `#version 300 es
precision highp float;
in vec3 direction;
uniform vec3 tint;
out vec4 color;
void main() {
  float light = 0.65 + 0.35 * dot(normalize(direction), normalize(vec3(0.6, 0.9, 0.3)));
  color = vec4(tint * light, 1.0);
}`);
const u = getUniforms(gl, program);
const room = createMesh(gl, box(2.2, 1.3, 1.6));
const wood = [0.6, 0.4, 0.28];
const things = [
  { mesh: createMesh(gl, box(0.9, 0.08, 0.5)), at: [0.3, -0.25, 0], tint: [0.7, 0.5, 0.3] },
  { mesh: createMesh(gl, box(0.08, 0.36, 0.4)), at: [-0.05, -0.47, 0], tint: wood },
  { mesh: createMesh(gl, box(0.08, 0.36, 0.4)), at: [0.65, -0.47, 0], tint: wood },
  { mesh: createMesh(gl, torus(0.13, 0.06)), at: [0.3, -0.15, 0], tint: [0.95, 0.75, 0.35] },
  { mesh: createMesh(gl, box(0.4, 0.8, 0.4)), at: [-0.75, -0.25, -0.5], tint: [.4, .6, .7] }
];

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.12, 0.13, 0.2, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.useProgram(program);

  const camera = multiply(scaling(1 / aspect, 1, -0.2), scaling(0.72));
  const turn = multiply(camera, rotationX(0.45), rotationY(time * 0.5));

  gl.cullFace(gl.FRONT);                      // the room: only the walls behind
  gl.uniformMatrix4fv(u.matrix, false, turn);
  gl.uniform3f(u.tint, 0.95, 0.85, 0.75);
  room.draw();

  gl.cullFace(gl.BACK);                       // everything else as usual
  for (const { mesh, at, tint } of things) {
    gl.uniformMatrix4fv(u.matrix, false, multiply(turn, translation(...at)));
    gl.uniform3fv(u.tint, tint);
    mesh.draw();
  }
});
