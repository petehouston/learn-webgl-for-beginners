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
uniform vec3 sunColor;
uniform vec3 ambient;
void main() {
  vec3 n = normalize(facing);
  float sun = max(dot(n, toLight), 0.0);
  vec3 light = ambient + sunColor * sun;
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
  gl.clearColor(0.86, 0.84, 0.82, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const view = orbit.update(delta);
  const a = time * 0.8;
  material.use({ projection: perspective(40, aspect, 0.1, 100), view, eye: orbit.eye }, {
    toLight: normalize([Math.sin(a), 0.6, Math.cos(a)]),
    sunColor: [1.0, 0.92, 0.8],
    ambient: [0.13, 0.15, 0.2]
  });
  material.draw(table, translation(0, 0, 0), { tint: [0.9, 0.85, 0.8] });
  material.draw(ball, translation(-0.2, 0.6, 0.6), { tint: [0.95, 0.5, 0.35] });
  const turned = multiply(translation(1.4, 0.45, -0.2), rotationY(0.5));
  material.draw(cube, turned, { tint: [0.4, 0.62, 0.8] });
  material.draw(vase, translation(-1.5, 0, -0.3), { tint: [0.93, 0.9, 0.85] });
  material.draw(cone, translation(0.4, 0.65, -1.2), { tint: [0.55, 0.72, 0.5] });
  material.draw(ring, translation(-1.1, 0.16, 1.2), { tint: [0.95, 0.76, 0.35] });
});
