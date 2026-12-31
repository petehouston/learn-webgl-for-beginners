import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationZ, scaling, translation } from '/lib/mat4.js';
import { createMaterial, standardVertex } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { sphere } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const fragment = `
uniform vec3 toLight;
void main() {
  float sun = max(dot(normalize(facing), toLight), 0.0);
  vec3 light = vec3(0.1, 0.12, 0.18) + vec3(1.0, 0.93, 0.82) * sun;
  color = vec4(toScreen(vec3(0.9, 0.5, 0.25) * light), 1.0);
}`;
const wrongVertex = standardVertex.replace('transpose(inverse(mat3(model)))', 'mat3(model)');
const materials = [
  createMaterial(gl, fragment, wrongVertex),
  createMaterial(gl, fragment)
];
const ball = createMesh(gl, sphere(1));

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.16, 0.18, 0.24, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const camera = {
    projection: perspective(35, aspect, 0.1, 100),
    view: translation(0, 0, -5.5),
    eye: [0, 0, 5.5]
  };
  materials.forEach((material, i) => {
    material.use(camera, { toLight: normalize([0.3, 1, 0.5]) });
    const place = translation(i ? 1.35 : -1.35, 0, 0);
    const tilt = rotationZ(Math.sin(time) * 0.4);
    material.draw(ball, multiply(place, tilt, scaling(1.15, 0.3, 1.15)));
  });
});
