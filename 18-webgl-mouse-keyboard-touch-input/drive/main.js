import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform float aspect;
uniform vec3 place;              // x, y, angle
uniform vec4 box;                // a part of the car: center and half size
void main() {
  vec2 p = position * box.zw + box.xy;
  float c = cos(place.z), s = sin(place.z);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + place.xy;
  gl_Position = vec4(p.x / aspect, p.y, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
uniform vec3 tint;
out vec4 color;
void main() {
  color = vec4(tint, 1.0);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, { position: [-1, -1, 1, -1, -1, 1, 1, 1] }, { position: 2 });

const keys = new Set();
addEventListener('keydown', (event) => {
  if (event.code.startsWith('Arrow')) event.preventDefault();    // no scrolling
  keys.add(event.code);
});
addEventListener('keyup', (event) => keys.delete(event.code));
addEventListener('blur', () => keys.clear());

const down = (...codes) => codes.some((code) => keys.has(code));
const car = { x: -1, y: -0.45, angle: 0, speed: 0 };
const marks = [];

function part(x, y, width, height, tint) {
  gl.uniform4f(u.box, x, y, width, height);
  gl.uniform3fv(u.tint, tint);
  square.draw(gl.TRIANGLE_STRIP);
}

startLoop((time, delta) => {
  const gas = down('ArrowUp', 'KeyW') - down('ArrowDown', 'KeyS');
  const turn = down('ArrowLeft', 'KeyA') - down('ArrowRight', 'KeyD');
  car.speed += gas * 1.8 * delta;
  car.speed *= Math.exp(-1.2 * delta);                           // friction
  car.angle += turn * 3.4 * Math.min(1, Math.abs(car.speed) * 2) * delta;
  car.x += Math.cos(car.angle) * car.speed * delta;
  car.y += Math.sin(car.angle) * car.speed * delta;
  if (Math.abs(car.speed) > 0.1) marks.push({ ...car });
  if (marks.length > 260) marks.shift();

  const aspect = fitCanvas(gl);
  gl.clearColor(0.93, 0.87, 0.74, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.aspect, aspect);

  for (const mark of marks) {
    gl.uniform3f(u.place, mark.x, mark.y, mark.angle);
    part(-0.08, 0.06, 0.02, 0.015, [0.84, 0.76, 0.62]);
    part(-0.08, -0.06, 0.02, 0.015, [0.84, 0.76, 0.62]);
  }
  gl.uniform3f(u.place, car.x, car.y, car.angle);
  for (const [x, y] of [[-0.09, 0.075], [-0.09, -0.075], [0.09, 0.075], [0.09, -0.075]]) {
    part(x, y, 0.032, 0.02, [0.2, 0.2, 0.25]);
  }
  part(0, 0, 0.15, 0.07, [0.88, 0.32, 0.3]);
  part(-0.02, 0, 0.07, 0.055, [0.97, 0.95, 0.9]);
  part(0.06, 0, 0.018, 0.055, [0.35, 0.55, 0.7]);
});
