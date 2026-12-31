import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { sphere } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const material = createMaterial(gl, `
uniform vec3 toLight;
uniform vec3 tint;
uniform float power;
uniform float strength;
void main() {
  vec3 n = normalize(facing);
  vec3 toEye = normalize(eye - place);
  vec3 halfway = normalize(toLight + toEye);
  float sun = max(dot(n, toLight), 0.0);
  float shine = pow(max(dot(n, halfway), 0.0), power) * strength * step(0.001, sun);
  vec3 ambient = mix(vec3(0.05, 0.04, 0.04), vec3(0.12, 0.15, 0.22), n.y * 0.5 + 0.5);
  color = vec4(toScreen(toLinear(tint) * (ambient + sun) + shine), 1.0);
}`);
const ball = createMesh(gl, sphere(0.62, 64, 40));
const looks = [[1, 0], [6, 0.12], [25, 0.25], [120, 0.7], [900, 2.5]];

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.9, 0.88, 0.85, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  material.use({
    projection: perspective(32, aspect, 0.1, 100), view: translation(0, 0, -7), eye: [0, 0, 7]
  });
  const toLight = normalize([Math.sin(time) * 0.9, 0.8, 0.8]);
  looks.forEach(([power, strength], i) => {
    const model = translation((i - 2) * 1.4, 0, 0);
    material.draw(ball, model, { toLight, power, strength, tint: [0.16, 0.5, 0.55] });
  });
});
