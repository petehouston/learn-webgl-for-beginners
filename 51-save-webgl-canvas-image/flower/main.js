import { fitCanvas } from '/lib/canvas.js';
import { hex } from '/lib/color.js';
import { startLoop } from '/lib/loop.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { identity } from '/lib/mat4.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { saveFile, takePicture } from '/lib/save.js';
import { grid } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, { distance: 7.2, pitch: 0.95, yaw: 0.4 });

const material = createMaterial(gl, `
uniform vec3 inner;
uniform vec3 outer;
void main() {
  vec3 n = normalize(facing);
  vec3 look = normalize(eye - place);
  if (dot(n, look) < 0.0) n = -n;
  float light = 0.45 + 0.65 * max(dot(n, normalize(vec3(0.5, 1.0, 0.3))), 0.0);
  float rim = pow(1.0 - dot(n, look), 3.0);
  vec3 paint = mix(inner, outer, smoothstep(0.1, 0.95, spot.y));
  color = vec4(toScreen(paint * light + rim * 0.25), 1.0);
}`);

const flower = { petals: 6, curl: 0.55, layers: 4, inner: '#ffd166', outer: '#ef476f' };
const linear = (color) => hex(color).map((value) => value ** 2.2);
let meshes = [];

function grow() {
  for (const mesh of meshes) mesh.delete();
  meshes = Array.from({ length: flower.layers }, (_, layer) => {
    const size = 1 - layer * 0.2;
    const lift = (1 - size) * 2.2;
    const point = (u, v) => {
      const angle = u * Math.PI * 2 + layer * 0.55;
      const petal = 0.55 + 0.45 * Math.abs(Math.cos((angle * flower.petals) / 2)) ** 0.6;
      const r = v * 2.3 * size * petal;
      const bend = v * v * (0.4 + lift * 0.8) - (v ** 6) * flower.curl * (0.9 - layer * 0.15);
      return [Math.cos(angle) * r, bend + layer * 0.05 - 0.4, Math.sin(angle) * r];
    };
    return createMesh(gl, grid(220, 40, (u, v) => {
      const p = point(u, v + 0.001);
      const a = point(u + 0.002, v + 0.001).map((value, i) => value - p[i]);
      const b = point(u, v + 0.011).map((value, i) => value - p[i]);
      const normal = [
        b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]
      ];
      const length = Math.hypot(...normal) || 1;
      return { position: p, normal: normal.map((value) => value / length) };
    }));
  });
}
grow();

let view = null;
function draw(aspect) {
  gl.clearColor(0.09, 0.12, 0.2, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  const colors = { inner: linear(flower.inner), outer: linear(flower.outer) };
  const projection = perspective(40, aspect, 0.1, 50);
  material.use({ projection, view, eye: orbit.eye }, colors);
  for (const mesh of meshes) material.draw(mesh, identity());
}

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw += delta * 0.25;
  view = orbit.update(delta);
  draw(aspect);
});

for (const input of document.querySelectorAll('input')) {
  input.addEventListener('input', () => {
    flower[input.name] = input.type === 'color' ? input.value : Number(input.value);
    if (input.type === 'range') grow();
  });
}

const status = document.querySelector('#status');
document.querySelector('#save').addEventListener('click', async () => {
  const blob = await takePicture(gl, draw, 3000, 3000);
  status.textContent = `flower.png, 3000 × 3000 pixels, ${Math.round(blob.size / 1024)} KB`;
  saveFile(blob, 'flower.png');
});
