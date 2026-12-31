import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationZ, scaling, translation } from '/lib/mat4.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
uniform mat4 matrix;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
}`, `#version 300 es
precision highp float;
uniform vec3 tint;
out vec4 color;
void main() {
  color = vec4(tint, 1.0);
}`);
const u = getUniforms(gl, program);

// One square, 1 x 1, and its middle is at 0, 0
const square = createMesh(gl, {
  position: [-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]
});

function draw(matrix, tint) {
  gl.uniformMatrix4fv(u.matrix, false, matrix);
  gl.uniform3fv(u.tint, tint);
  square.draw(gl.TRIANGLE_STRIP);
}

function windmill(base, time) {
  const part = (x, y, width, height, tint, angle = 0) => draw(
    multiply(base, translation(x, y, 0), rotationZ(angle), scaling(width, height, 1)), tint
  );
  part(0, 0.6, 0.6, 1.2, [0.98, 0.93, 0.82]);
  part(0, 1.2, 0.42, 0.42, [0.78, 0.33, 0.28], Math.PI / 4);
  part(0, 0.2, 0.18, 0.4, [0.45, 0.3, 0.22]);
  for (let i = 0; i < 4; i += 1) {
    const turn = rotationZ(time + (i * Math.PI) / 2);
    const blade = multiply(translation(0, 1.2, 0), turn, translation(0, 0.5, 0));
    draw(multiply(base, blade, scaling(0.16, 0.8, 1)), [0.55, 0.4, 0.32]);
  }
}

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.68, 0.85, 0.93, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);

  const camera = multiply(scaling(1 / aspect, 1, 1), scaling(0.7), translation(0, -0.8, 0));
  draw(multiply(camera, translation(0, -1, 0), scaling(6, 2, 1)), [0.5, 0.72, 0.42]);
  windmill(multiply(camera, translation(-1.5, -0.05, 0), scaling(0.7)), time * 0.8);
  windmill(multiply(camera, translation(1.6, 0, 0), scaling(0.55)), time * 1.7);
  windmill(multiply(camera, translation(0, -0.35, 0), scaling(1.15)), time);
});
