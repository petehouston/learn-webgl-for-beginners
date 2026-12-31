import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { plane } from '/lib/shapes.js';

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
const floor = createMesh(gl, plane(4.6, 2.6));
const rug = createMesh(gl, plane(1.1, 1.8));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.12, 0.13, 0.2, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);

  const camera = multiply(scaling(1 / aspect, 1, -0.2), scaling(0.72));
  const tilt = 0.75 + Math.sin(time * 0.8) * 0.15;
  const turn = multiply(camera, rotationX(tilt), rotationY(Math.sin(time * 0.5) * 0.4));
  function draw(mesh, x, y, tint) {
    gl.uniformMatrix4fv(u.matrix, false, multiply(turn, translation(x, y, 0)));
    gl.uniform3fv(u.tint, tint);
    mesh.draw();
  }

  draw(floor, 0, 0, [0.85, 0.72, 0.55]);
  draw(rug, -1.5, 0.0000001, [0.85, 0.35, 0.35]);       // practically the same height
  draw(rug, 0, 0.01, [0.35, 0.65, 0.6]);                // a bit higher

  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(-1, -1);                             // same height, but it wins
  draw(rug, 1.5, 0, [0.45, 0.5, 0.85]);
  gl.disable(gl.POLYGON_OFFSET_FILL);
});
