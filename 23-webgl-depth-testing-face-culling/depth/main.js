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
const cube = createMesh(gl, box(1.1, 1.1, 1.1));
const ring = createMesh(gl, torus(1.15, 0.22));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.12, 0.13, 0.2, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);

  for (const side of [-1, 1]) {
    if (side === 1) gl.enable(gl.DEPTH_TEST);
    else gl.disable(gl.DEPTH_TEST);

    const place = multiply(scaling(1 / aspect, 1, -0.2), translation(side * 0.88, 0, 0));
    const turn = multiply(scaling(0.55), rotationX(0.5), rotationY(time * 0.7));
    gl.uniformMatrix4fv(u.matrix, false, multiply(place, turn));
    gl.uniform3f(u.tint, 0.95, 0.5, 0.42);
    cube.draw();
    gl.uniform3f(u.tint, 0.45, 0.75, 0.95);
    ring.draw();
  }
});
