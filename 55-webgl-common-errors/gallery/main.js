import { hex } from '/lib/color.js';
import { startLoop } from '/lib/loop.js';
import { identity, multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { cylinder, torus } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const flipped = (shape) => ({ ...shape, normal: shape.normal.map((value) => -value) });
const donut = torus(0.8, 0.38, 72, 32);
const meshes = {
  right: createMesh(gl, donut),
  inside: createMesh(gl, flipped(donut)),
  short: createMesh(gl, { ...donut, indices: donut.indices.slice(0, 6000) })
};
const plate = createMesh(gl, cylinder(1.5, 1.7, 0.12, 64));

const material = createMaterial(gl, `
uniform vec3 tint;
uniform float icing;
uniform float gamma;
void main() {
  vec3 n = normalize(facing);
  float wave = place.y + 0.06 * sin(atan(place.x, place.z) * 9.0);
  vec3 paint = icing > 0.5 && wave > 0.38 ? vec3(0.85, 0.12, 0.3) : tint;
  vec3 light = paint * (0.3 + 0.9 * max(dot(n, normalize(vec3(0.5, 1.0, 0.7))), 0.0));
  color = vec4(gamma > 0.5 ? toScreen(light) : light, 1.0);
}`);

const fields = [
  { name: 'Everything is right' },
  { name: 'No depth test', depth: false },
  { name: 'Wrong side culled', cull: gl.FRONT },
  { name: 'Wrong aspect ratio', aspect: 1.8 },
  { name: 'Normals turned around', mesh: 'inside' },
  { name: 'Count too small', mesh: 'short' },
  { name: 'Gamma forgotten', gamma: 0 },
  { name: 'Matrices in the wrong order', order: true }
];
const [width, height] = [canvas.width / 4, canvas.height / 2];
const sheet = document.body.appendChild(document.createElement('div'));
sheet.style.cssText = 'position:fixed;inset:0;font:600 14px sans-serif;color:#fff';
fields.forEach(({ name }, i) => {
  const text = sheet.appendChild(document.createElement('span'));
  text.textContent = name;
  const [left, top] = [(i % 4) * 200 + 10, i < 4 ? 8 : 233];
  text.style.cssText = `position:absolute;left:${left}px;top:${top}px`;
});

gl.enable(gl.SCISSOR_TEST);
startLoop((time) => {
  fields.forEach((field, i) => {
    const area = [(i % 4) * width, i < 4 ? height : 0, width, height];
    gl.viewport(...area);
    gl.scissor(...area);
    gl.clearColor(...hex(i % 2 === Math.floor(i / 4) ? '#2f5d73' : '#28506a'), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (field.depth === false) gl.disable(gl.DEPTH_TEST);
    else gl.enable(gl.DEPTH_TEST);
    if (field.cull) gl.enable(gl.CULL_FACE);
    else gl.disable(gl.CULL_FACE);
    if (field.cull) gl.cullFace(field.cull);

    const eye = [0, 3.4, 5.4];
    const projection = perspective(40, field.aspect ?? width / height, 0.1, 50);
    const view = lookAt(eye, [0, 0.2, 0]);
    material.use({ projection, view, eye }, { gamma: field.gamma ?? 1 });
    const turn = multiply(rotationY(time * 0.8), rotationX(Math.sin(time) * 0.1));
    const move = translation(0, 0.4, 0);
    const wrong = multiply(rotationX(time * 0.8), translation(0, 0.4, 1.1), scaling(0.8));
    const model = field.order ? wrong : multiply(move, turn);
    material.draw(meshes[field.mesh ?? 'right'], model, { tint: [0.6, 0.3, 0.1], icing: 1 });
    material.draw(plate, identity(), { tint: [0.75, 0.75, 0.72], icing: 0 });
  });
});
