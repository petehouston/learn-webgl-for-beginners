import { fitCanvas } from '/lib/canvas.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box, plane, sphere, torus } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const scene = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;
out vec3 facing;
out float far;
void main() {
  vec4 seen = view * model * vec4(position, 1.0);
  gl_Position = projection * seen;
  facing = mat3(view * model) * normal;
  far = -seen.z;
}`, `#version 300 es
precision highp float;
in vec3 facing;
in float far;
uniform vec3 tint;
layout(location = 0) out vec4 paint;
layout(location = 1) out vec4 direction;
layout(location = 2) out vec4 depth;
void main() {
  paint = vec4(tint, 1.0);
  direction = vec4(normalize(facing) * 0.5 + 0.5, 1.0);
  depth = vec4(vec3(smoothstep(8.5, 3.5, far)), 1.0);
}`);
const s = getUniforms(gl, scene);

const show = createProgram(gl, `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D paint;
uniform sampler2D direction;
uniform sampler2D depth;
out vec4 color;
void main() {
  vec2 half2 = fract(uv * 2.0);
  vec3 base = texture(paint, half2).rgb;
  vec3 n = texture(direction, half2).xyz * 2.0 - 1.0;
  float d = texture(depth, half2).r;
  vec3 lit = base * (0.25 + max(dot(n, normalize(vec3(0.5, 0.8, 0.6))), 0.0));
  vec3 foggy = mix(vec3(0.6, 0.7, 0.8), lit, smoothstep(0.0, 0.5, d));
  if (uv.y > 0.5) color = vec4(uv.x < 0.5 ? base : n * 0.5 + 0.5, 1.0);
  else color = vec4(uv.x < 0.5 ? vec3(d) : foggy, 1.0);
  if (min(abs(uv.x - 0.5), abs(uv.y - 0.5)) < 0.003) color = vec4(1.0);
}`);
const p = getUniforms(gl, show);

const target = createFramebuffer(gl, 16, 16, { colors: 3 });
const floor = createMesh(gl, plane(9, 9));
const things = [
  [createMesh(gl, sphere(0.7)), [-1.3, 0.7, 0], [0.95, 0.45, 0.35]],
  [createMesh(gl, box(1.1, 1.1, 1.1)), [0.6, 0.55, -1.2], [0.4, 0.65, 0.85]],
  [createMesh(gl, torus(0.5, 0.2)), [0.8, 0.2, 1], [0.95, 0.78, 0.35]]
];

startLoop((time) => {
  fitCanvas(gl);
  target.resize(canvas.width, canvas.height);
  const aspect = drawInto(gl, target);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(scene);
  gl.uniformMatrix4fv(s.projection, false, perspective(40, aspect, 0.1, 50));
  const turn = multiply(rotationX(0.42), rotationY(time * 0.4));
  gl.uniformMatrix4fv(s.view, false, multiply(translation(0, -0.4, -6), turn));
  for (const [mesh, at, tint] of [[floor, [0, 0, 0], [0.8, 0.78, 0.72]], ...things]) {
    gl.uniformMatrix4fv(s.model, false, translation(...at));
    gl.uniform3fv(s.tint, tint);
    mesh.draw();
  }

  drawInto(gl, null);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(show);
  ['paint', 'direction', 'depth'].forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target.textures[unit]);
    gl.uniform1i(p[name], unit);
  });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
});
