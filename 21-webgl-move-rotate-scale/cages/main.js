import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import {
  multiply, rotationX, rotationY, rotationZ, scaling, translation
} from '/lib/mat4.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
uniform mat4 matrix;
out float depth;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  depth = gl_Position.z;
}`, `#version 300 es
precision highp float;
in float depth;
uniform vec3 tint;
out vec4 color;
void main() {
  color = vec4(mix(tint, vec3(0.1, 0.11, 0.18), smoothstep(-0.2, 0.5, depth)), 1.0);
}`);
const u = getUniforms(gl, program);

// A cube of lines with a cross on its front side
const position = [];
const line = (...numbers) => position.push(...numbers);
for (const a of [-1, 1]) {
  for (const b of [-1, 1]) {
    line(-1, a, b, 1, a, b);
    line(a, -1, b, a, 1, b);
    line(a, b, -1, a, b, 1);
  }
}
for (let i = -0.8; i < 1; i += 0.2) {
  line(i, -1, 1, i, 1, 1);
  line(-1, i, 1, 1, i, 1);
}
const cube = createMesh(gl, { position });

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.1, 0.11, 0.18, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);

  const turns = [rotationX(time), rotationY(time), rotationZ(time)];
  const tints = [[1, 0.5, 0.45], [0.45, 0.9, 0.6], [0.5, 0.65, 1]];
  const tilt = multiply(rotationX(0.45), rotationY(-0.5));
  turns.forEach((turn, i) => {
    const place = translation((i - 1) * 1.15, 0, 0);
    const matrix = multiply(scaling(1 / aspect, 1, -0.5), place, scaling(0.3), tilt, turn);
    gl.uniformMatrix4fv(u.matrix, false, matrix);
    gl.uniform3fv(u.tint, tints[i]);
    cube.draw(gl.LINES);
  });
});
