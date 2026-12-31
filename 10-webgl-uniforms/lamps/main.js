import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
in vec2 position;
uniform vec4 box;                // center and half size
out vec2 place;
void main() {
  place = position;
  gl_Position = vec4(position * box.zw + box.xy, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 place;
uniform float time;
uniform vec3 wax;
uniform vec3 water;
uniform int blobs;
out vec4 color;

void main() {
  vec2 p = place * vec2(0.5, 1.0);
  float field = 0.0;
  for (int i = 0; i < blobs; i++) {
    float n = float(i);
    float up = sin(n * 1.7 + time * (0.4 + n * 0.07));
    vec2 center = vec2(sin(n * 2.4 + time * 0.3) * 0.28, up);
    float radius = 0.09 + 0.03 * sin(n * 5.0);
    field += radius * radius / dot(p - center, p - center);
  }
  float inside = smoothstep(0.95, 1.05, field);
  vec3 glow = water + wax * field * 0.35 + 0.08 * (1.0 - place.y);
  vec3 drop = wax * (0.85 + 0.15 * min(field, 2.0));
  color = vec4(mix(glow, drop, inside), 1.0);
}`);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
const square = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
gl.bufferData(gl.ARRAY_BUFFER, square, gl.STATIC_DRAW);
const position = gl.getAttribLocation(program, 'position');
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

const place = {};
for (const name of ['box', 'time', 'wax', 'water', 'blobs']) {
  place[name] = gl.getUniformLocation(program, name);
}

const lamps = [
  { box: [-0.62, 0, 0.26, 0.86], wax: [1, 0.42, 0.2], water: [0.28, 0.05, 0.2], blobs: 5 },
  { box: [0, 0, 0.26, 0.86], wax: [0.35, 0.95, 0.6], water: [0.03, 0.15, 0.3], blobs: 7 },
  { box: [0.62, 0, 0.26, 0.86], wax: [1, 0.8, 0.35], water: [0.12, 0.08, 0.4], blobs: 9 }
];

function frame(now) {
  gl.clearColor(0.07, 0.06, 0.1, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(place.time, now / 1000);
  for (const lamp of lamps) {
    gl.uniform4fv(place.box, lamp.box);
    gl.uniform3fv(place.wax, lamp.wax);
    gl.uniform3fv(place.water, lamp.water);
    gl.uniform1i(place.blobs, lamp.blobs);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
