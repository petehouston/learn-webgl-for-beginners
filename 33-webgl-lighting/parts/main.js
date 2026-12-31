import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationY, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, lathe, plane, sphere, torus } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 6, target: [0, 0.6, 0], pitch: 0.35, yaw: 0.3
});

const material = createMaterial(gl, `
uniform vec3 tint;
uniform vec3 toLight;
uniform int part;
void main() {
  vec3 n = normalize(facing);
  float sun = max(dot(n, toLight), 0.0);
  vec3 flatLight = vec3(0.2);
  vec3 skyLight = mix(vec3(0.12, 0.08, 0.05), vec3(0.18, 0.26, 0.42), n.y * 0.5 + 0.5);
  vec3 sunLight = vec3(1.0, 0.9, 0.75) * sun;
  vec3 light = flatLight;
  if (part == 1) light = skyLight;
  if (part == 2) light = sunLight;
  if (part == 3) light = skyLight + sunLight;
  color = vec4(toScreen(toLinear(tint) * light), 1.0);
}`);

const table = createMesh(gl, plane(9, 9));
const ball = createMesh(gl, sphere(0.6));
const cube = createMesh(gl, box(0.9, 0.9, 0.9));
const ring = createMesh(gl, torus(0.42, 0.16));
const cone = createMesh(gl, cylinder(0.5, 0, 1.3));
const vase = createMesh(gl, lathe([[0, 0], [0.3, 0], [0.5, 0.35], [0.46, 0.7], [0.2, 1.15],
  [0.2, 1.35], [0.32, 1.5], [0.26, 1.5], [0.15, 1.35], [0.15, 1.1]]));

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.1, 0.1, 0.13, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const view = translation(0, -0.75, -5.6);
  material.use({ projection: perspective(35, aspect, 0.1, 100), view, eye: [0, 0.75, 5.6] });
  material.set({ toLight: normalize([-0.7, 0.8, 0.6]), tint: [0.93, 0.88, 0.8] });
  const at = gl.getUniformLocation(material.program, 'part');
  for (let part = 0; part < 4; part += 1) {
    gl.uniform1i(at, part);
    material.draw(vase, translation((part - 1.5) * 1.35, 0, 0));
  }
});
