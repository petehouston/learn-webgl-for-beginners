import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 3) in vec3 tint;
out vec3 mixed;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  mixed = tint;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
}`);

const COLUMNS = 60;
const positions = new Float32Array((COLUMNS + 1) * 4);
const tints = new Float32Array((COLUMNS + 1) * 6);

function wave(time) {
  for (let i = 0; i <= COLUMNS; i += 1) {
    const t = i / COLUMNS;
    const lift = Math.sin(t * 7 - time * 4) * 0.16 * t;
    const light = 0.75 + Math.cos(t * 7 - time * 4) * 0.25 * t;
    positions.set([-0.7 + t * 1.4, 0.7 + lift, -0.7 + t * 1.4, -0.3 + lift], i * 4);
    const top = [light, light * 0.35, light * 0.3];
    const bottom = [light * 0.9, light * 0.2, light * 0.25];
    tints.set([...top, ...bottom], i * 6);
  }
}

function dynamicBuffer(location, size, array) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, array.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  return buffer;
}
const positionBuffer = dynamicBuffer(0, 2, positions);
const tintBuffer = dynamicBuffer(3, 3, tints);

function frame(now) {
  wave(now / 1000);
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
  gl.bindBuffer(gl.ARRAY_BUFFER, tintBuffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, tints);

  gl.clearColor(0.55, 0.78, 0.95, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLUMNS + 1) * 2);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
