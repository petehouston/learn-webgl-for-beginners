import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { box, cylinder, lathe, plane, sphere, torus } from '/lib/shapes.js';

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
  color = vec4(normalize(direction) * 0.5 + 0.5, 1.0);
}`);
const u = getUniforms(gl, program);

const vase = [[0, -1], [0.45, -1], [0.62, -0.75], [0.66, -0.45], [0.5, -0.05], [0.28, 0.3],
  [0.25, 0.55], [0.4, 0.9]];
const meshes = [
  box(1.3, 1.3, 1.3), sphere(0.9), cylinder(0.65, 0.65, 1.5),
  cylinder(0.9, 0, 1.6), torus(0.7, 0.3), lathe(vase)
].map((shape) => createMesh(gl, shape));

gl.enable(gl.DEPTH_TEST);

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.1, 0.11, 0.17, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);

  const camera = multiply(scaling(1 / aspect, 1, -0.2), scaling(0.4));
  meshes.forEach((mesh, i) => {
    const x = ((i % 3) - 1) * 2.7;
    const y = i < 3 ? 1.15 : -1.15;
    const turn = multiply(rotationX(0.5 + Math.sin(time * 0.7) * 0.3), rotationY(time * 0.8));
    gl.uniformMatrix4fv(u.matrix, false, multiply(camera, translation(x, y, 0), turn));
    gl.uniformMatrix4fv(u.turn, false, turn);
    mesh.draw();
  });
});
