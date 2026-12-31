import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec3 bubble;
uniform float aspect;
out vec2 p;
void main() {
  p = position;
  vec2 place = bubble.xy + position * bubble.z;
  gl_Position = vec4(place.x / aspect, place.y, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
void main() {
  float r = length(p);
  if (r > 1.0) discard;
  float rim = pow(r, 5.0);
  vec3 rainbow = 0.55 + 0.45 * cos(p.y * 3.0 + p.x * 2.0 + vec3(0.0, 2.1, 4.2));
  float a = 0.08 + rim * 0.5;
  float light = smoothstep(0.22, 0.12, distance(p, vec2(-0.4, 0.45)));
  color = vec4(rainbow * a + light * 0.8, a + light * 0.8) * smoothstep(1.0, 0.97, r);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, {
  position: [-1, -1, 1, -1, -1, 1, 1, 1], indices: [0, 1, 3, 0, 3, 2]
}, { position: 2 });

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(program);
  gl.uniform1f(u.aspect, aspect);
  for (let i = 0; i < 14; i += 1) {
    const size = 0.1 + ((i * 37) % 11) * 0.025;
    const y = ((i * 0.37 + time * (0.12 + size * 0.2)) % 1) * 3 - 1.5;
    const x = (((i * 0.618) % 1) * 2 - 1) * aspect + Math.sin(time + i) * 0.1;
    gl.uniform3f(u.bubble, x, y, size);
    square.draw();
  }
});
