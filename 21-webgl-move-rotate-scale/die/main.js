import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling } from '/lib/mat4.js';
import { combine, fromAxis, slerp, toMatrix } from '/lib/quat.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 3) in vec3 tint;
uniform mat4 matrix;
out vec3 mixed;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  gl_PointSize = 9.0;
  mixed = tint;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
}`);
const u = getUniforms(gl, program);

// Each side is a cloud of points, so that we can look through the die
const position = [];
const tint = [];
const tints = [[1, 0.45, 0.4], [1, 0.8, 0.35], [0.4, 0.85, 0.6], [0.35, 0.75, 0.95],
  [0.55, 0.5, 1], [0.95, 0.5, 0.8]];
for (let side = 0; side < 6; side += 1) {
  for (let i = -9; i <= 9; i += 1) {
    for (let k = -9; k <= 9; k += 1) {
      const p = [i / 9, k / 9];
      p.splice(side % 3, 0, side < 3 ? 1 : -1);
      position.push(...p);
      tint.push(...tints[side]);
    }
  }
}
const die = createMesh(gl, { position, tint });
gl.enable(gl.DEPTH_TEST);

const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 0]];
let from = fromAxis([0, 1, 0], 0);
let to = from;
let step = -1;

startLoop((time) => {
  const now = Math.floor(time / 1.1);
  if (now !== step) {
    step = now;
    from = to;
    to = combine(fromAxis(axes[step % 4], Math.PI / 2), from);      // a quarter turn more
  }
  const t = Math.min(1, ((time / 1.1) % 1) * 1.5);
  const turn = toMatrix(slerp(from, to, t * t * (3 - 2 * t)));

  const aspect = fitCanvas(gl);
  gl.clearColor(0.09, 0.1, 0.16, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  const camera = multiply(scaling(1 / aspect, 1, -0.4), rotationX(0.5), rotationY(-0.6));
  gl.uniformMatrix4fv(u.matrix, false, multiply(camera, scaling(0.52), turn));
  die.draw(gl.POINTS);
});
