import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec2 place;
uniform vec2 scale;
out vec2 local;
void main() {
  local = position;
  vec2 p = position * scale + place;
  gl_Position = vec4(p / vec2(16.0 / 9.0, 1.0), 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 local;
uniform vec3 tint;
out vec4 color;
void main() {
  float shine = smoothstep(0.35, 0.0, distance(local, vec2(-0.35, 0.4)));
  color = vec4(tint * (0.85 + 0.2 * local.y) + shine * 0.35, 1.0);
}`);
const u = getUniforms(gl, program);

// A disk with a radius of 1
const position = [0, 0];
const indices = [];
for (let i = 0; i < 48; i += 1) {
  const angle = (i / 48) * Math.PI * 2;
  position.push(Math.cos(angle), Math.sin(angle));
  indices.push(0, i + 1, ((i + 1) % 48) + 1);
}
const disk = createMesh(gl, { position, indices }, { position: 2 });

function draw(x, y, width, height, tint) {
  gl.uniform2f(u.place, x, y);
  gl.uniform2f(u.scale, width, height);
  gl.uniform3fv(u.tint, tint);
  disk.draw();
}

function frame(now) {
  const t = (now / 900) % 1;                    // one jump takes 900 milliseconds
  const height = 4 * t * (1 - t);               // 0 on the ground, 1 at the top
  const squash = Math.max(0, 1 - height * 6);   // only close to the ground

  gl.clearColor(0.98, 0.86, 0.68, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  draw(0, -0.72, 0.34 - height * 0.16, 0.05 - height * 0.02, [0.8, 0.62, 0.5]);
  const flat = 0.26 * (1 - squash * 0.25);
  draw(0, -0.7 + flat + height * 0.95, 0.26 * (1 + squash * 0.2), flat, [0.9, 0.35, 0.35]);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
