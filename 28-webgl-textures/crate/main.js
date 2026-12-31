import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { rotationY, translation, multiply } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box, plane } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;
out vec2 spot;
out vec3 direction;
void main() {
  gl_Position = projection * view * model * vec4(position, 1.0);
  spot = uv;
  direction = mat3(model) * normal;
}`, `#version 300 es
precision highp float;
in vec2 spot;
in vec3 direction;
uniform sampler2D picture;
uniform float repeat;
out vec4 color;
void main() {
  vec3 paint = texture(picture, spot * repeat).rgb;
  float light = 0.62 + 0.38 * dot(normalize(direction), normalize(vec3(0.5, 0.9, 0.7)));
  color = vec4(paint * light, 1.0);
}`);
const u = getUniforms(gl, program);

const [wood, tiles] = await Promise.all([
  loadTexture(gl, '/textures/wood-color.webp'),
  loadTexture(gl, '/textures/tiles-color.webp', { repeat: true })
]);
const crate = createMesh(gl, box(1, 1, 1));
const floor = createMesh(gl, plane(12, 12));
const orbit = createOrbit(canvas, { distance: 4.6, target: [0, 0.75, 0], pitch: 0.4 });
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.CULL_FACE);

function draw(mesh, texture, repeat, model) {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(u.picture, 0);
  gl.uniform1f(u.repeat, repeat);
  gl.uniformMatrix4fv(u.model, false, model);
  mesh.draw();
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.85, 0.9, 0.94, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniformMatrix4fv(u.projection, false, perspective(45, aspect, 0.1, 100));
  orbit.goal.yaw += delta * 0.4;
  gl.uniformMatrix4fv(u.view, false, orbit.update(delta));

  draw(floor, tiles, 6, translation(0, 0, 0));
  draw(crate, wood, 1, multiply(translation(-0.6, 0.5, 0), rotationY(0.3)));
  draw(crate, wood, 1, multiply(translation(0.65, 0.5, 0.1), rotationY(-0.15)));
  draw(crate, wood, 1, multiply(translation(0, 1.5, 0), rotationY(0.7)));
});
