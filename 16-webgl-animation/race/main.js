import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec4 box;                      // center and half size, in pixels
out vec2 local;
void main() {
  local = position;
  gl_Position = vec4((position * box.zw + box.xy) / vec2(400.0, 225.0) - 1.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 local;
uniform vec3 tint;
uniform bool round_shape;
out vec4 color;
void main() {
  if (round_shape && length(local) > 1.0) discard;
  color = vec4(tint, 1.0);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, { position: [-1, -1, 1, -1, -1, 1, 1, 1] }, { position: 2 });

function box(x, y, width, height, tint, round = false) {
  gl.uniform4f(u.box, x, y, width, height);
  gl.uniform3fv(u.tint, tint);
  gl.uniform1i(u.round_shape, round);
  square.draw(gl.TRIANGLE_STRIP);
}

const runners = [60, 20, 6].map((fps, i) => ({
  wait: 1 / fps, last: 0, step: 0, time: 0, y: 350 - i * 125,
  tint: [[1, 0.6, 0.3], [0.4, 0.8, 0.7], [0.6, 0.6, 1]][i]
}));

function frame(now) {
  const seconds = now / 1000;
  for (const runner of runners) {
    const delta = seconds - runner.last;
    if (delta < runner.wait - 0.001) continue;     // this one has to wait
    runner.last = seconds;
    runner.step += 1.6;                            // the same step for each picture
    runner.time += 96 * delta;                     // 96 pixels per second
  }

  gl.clearColor(0.1, 0.11, 0.17, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  for (const { y, tint, step, time } of runners) {
    box(210, y, 170, 3, [0.25, 0.27, 0.37]);
    box(590, y, 170, 3, [0.25, 0.27, 0.37]);
    box(50 + (step % 320), y, 20, 20, tint, true);
    box(430 + (time % 320), y, 20, 20, tint, true);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
