import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const COUNT = 14;

const program = createProgram(gl, `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
const int COUNT = ${COUNT};
uniform vec2 points[COUNT];      // in pixels
uniform vec3 tints[COUNT];
out vec4 color;

void main() {
  float best = 1e9;
  float second = 1e9;
  int winner = 0;
  for (int i = 0; i < COUNT; i++) {
    float far = distance(gl_FragCoord.xy, points[i]);
    if (far < best) {
      second = best;
      best = far;
      winner = i;
    } else {
      second = min(second, far);
    }
  }
  float border = smoothstep(2.0, 5.0, second - best);
  color = vec4(tints[winner] * (1.1 - best / 260.0) * border, 1.0);
  if (best < 5.0) color.rgb = vec3(0.05);
}`);
const u = getUniforms(gl, program);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

const points = new Float32Array(COUNT * 2);
const tints = [];
for (let i = 0; i < COUNT; i += 1) {
  const t = i / COUNT;
  tints.push(0.95 - t * 0.5, 0.45 + Math.sin(t * 9) * 0.25, 0.35 + t * 0.6);
}

gl.useProgram(program);
gl.uniform3fv(u.tints, tints);

function frame(now) {
  const time = now / 1000;
  for (let i = 0; i < COUNT; i += 1) {
    points[i * 2] = 400 + Math.sin(i * 2.4 + time * 0.5) * (60 + i * 25);
    points[i * 2 + 1] = 225 + Math.cos(i * 2.4 + time * 0.4) * (30 + i * 14);
  }
  gl.uniform2fv(u.points, points);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
