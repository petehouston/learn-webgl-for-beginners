import { fitCanvas } from '/lib/canvas.js';
import { paintCubeMap } from '/lib/cubemap.js';
import { startLoop } from '/lib/loop.js';
import { inverse, multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { sphere, torus } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, { distance: 5.5, yaw: -1.4, pitch: 0.06, low: -1.2 });

// Mountains, a low sun and some clouds
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const soft = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const world = paintCubeMap(gl, 512, (x, y, z) => {
  const a = Math.atan2(x, z);
  let sky = mix([1, 0.72, 0.5], [0.25, 0.4, 0.75], soft(-0.02, 0.65, y));
  const sun = x * 0.58 + y * 0.2 + z * -0.79;
  sky = mix(sky, [1, 0.88, 0.6], soft(0.9, 1, sun) * 0.7);
  sky = mix(sky, [1, 1, 0.92], soft(0.9965, 0.998, sun));
  const px = x / (y + 0.12);
  const pz = z / (y + 0.12);
  const cloud = Math.sin(px * 1.7 + Math.sin(pz * 1.3) * 1.4) + Math.sin(pz * 2.6 + px * 0.8);
  const thick = soft(0.7, 1.8, cloud) * soft(0.05, 0.3, y) * 0.75;
  if (y > 0) sky = mix(sky, [1, 0.93, 0.9], thick);
  const ridge = (k, h) => h * (0.6 + 0.25 * Math.sin(a * k) + 0.2 * Math.sin(a * k * 3 + 1)
    + 0.06 * Math.sin(a * k * 9));
  if (y < ridge(3, 0.16)) sky = [0.62, 0.5, 0.62];
  if (y < ridge(4, 0.09)) sky = [0.36, 0.33, 0.48];
  if (y < 0) sky = mix([0.42, 0.42, 0.5], [0.14, 0.2, 0.26], soft(0, -0.5, y));
  return sky;
});

const skyProgram = createProgram(gl, `#version 300 es
uniform mat4 back;
out vec3 direction;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 1.0, 1.0);
  vec4 far = back * vec4(p, 1.0, 1.0);
  direction = far.xyz / far.w;
}`, `#version 300 es
precision highp float;
in vec3 direction;
uniform samplerCube world;
out vec4 color;
void main() {
  color = texture(world, direction);
}`);
const s = getUniforms(gl, skyProgram);

function drawSky(projection, view) {
  const onlyTurn = [...view.slice(0, 12), 0, 0, 0, 1];        // the sky never comes closer
  gl.useProgram(skyProgram);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(world.type, world.texture);
  gl.uniform1i(s.world, 0);
  gl.uniformMatrix4fv(s.back, false, inverse(multiply(projection, onlyTurn)));
  gl.depthFunc(gl.LEQUAL);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.depthFunc(gl.LESS);
}

const chrome = createMaterial(gl, `
uniform samplerCube world;
void main() {
  vec3 n = normalize(facing);
  vec3 look = normalize(place - eye);
  vec3 mirror = texture(world, reflect(look, n)).rgb;
  vec3 through;
  through.r = texture(world, refract(look, n, 1.0 / 1.42)).r;      // each color is bent
  through.g = texture(world, refract(look, n, 1.0 / 1.45)).g;      // a bit differently
  through.b = texture(world, refract(look, n, 1.0 / 1.48)).b;
  float edge = 0.04 + 0.96 * pow(1.0 - max(dot(-look, n), 0.0), 5.0);
  color = vec4(mix(through * vec3(0.96, 1.0, 0.98), mirror, edge), 1.0);
}`);
const ball = createMesh(gl, sphere(1.3, 96, 60));
const ring = createMesh(gl, torus(1.55, 0.14, 128, 32));

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = Math.sin(time * 0.6) * 0.7 - 0.63;
  const projection = perspective(50, aspect, 0.1, 100);
  const view = orbit.update(delta);

  chrome.use({ projection, view, eye: orbit.eye }, { world });
  chrome.draw(ball, translation(0, 0, 0));
  drawSky(projection, view);
});
