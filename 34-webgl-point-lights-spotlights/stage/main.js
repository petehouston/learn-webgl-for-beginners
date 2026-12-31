import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, lathe, plane, sphere } from '/lib/shapes.js';
import { normalize, subtract } from '/lib/vec3.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const material = createMaterial(gl, `
struct Spot {
  vec3 place;
  vec3 direction;
  vec3 tint;
  float inner;
  float outer;
};
uniform Spot spots[3];
uniform vec3 tint;

void main() {
  vec3 n = normalize(facing);
  vec3 light = vec3(0.02, 0.018, 0.03);
  for (int i = 0; i < 3; i += 1) {
    vec3 way = spots[i].place - place;
    float far = length(way);
    vec3 toLight = way / far;
    float angle = dot(-toLight, spots[i].direction);
    float cone = smoothstep(spots[i].outer, spots[i].inner, angle);
    light += spots[i].tint * cone * max(dot(n, toLight), 0.0) / (far * far + 0.1);
  }
  vec3 total = toLinear(tint) * light;
  color = vec4(toScreen(total / (total + 0.8) * 1.3), 1.0);
}`);

const boards = createMesh(gl, plane(14, 9));
const fold = createMesh(gl, cylinder(0.24, 0.24, 7, 20));
const step = createMesh(gl, cylinder(1.3, 1.3, 0.25, 48));
const figure = createMesh(gl, lathe([[0, 0], [0.55, 0], [0.5, 0.12], [0.22, 0.8], [0.3, 1.3],
  [0.26, 1.5], [0.1, 1.58], [0, 1.6]]));
const head = createMesh(gl, sphere(0.24, 32, 20));
const block = createMesh(gl, box(0.8, 0.8, 0.8));

const cosine = (degrees) => Math.cos((degrees * Math.PI) / 180);
const tints = [[95, 22, 30], [70, 66, 50], [20, 42, 105]];

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const eye = [Math.sin(time * 0.3) * 1.2, 2.1, 8.6];
  const view = lookAt(eye, [0, 1.4, 0]);
  material.use({ projection: perspective(38, aspect, 0.1, 100), view, eye });

  tints.forEach((tint, i) => {
    const place = [(i - 1) * 3.6, 6.2, 3];
    const x = (1 - i) * 1.4 + Math.sin(time * 0.9 + i * 2) * 1.6;
    const target = [x, 0.4, Math.cos(time * 0.7 + i) * 0.9];
    material.set({
      [`spots[${i}].place`]: place,
      [`spots[${i}].direction`]: normalize(subtract(target, place)),
      [`spots[${i}].tint`]: tint,
      [`spots[${i}].inner`]: cosine(10),
      [`spots[${i}].outer`]: cosine(12)
    });
  });

  material.draw(boards, translation(0, 0, 0), { tint: [0.8, 0.65, 0.5] });
  for (let i = -16; i <= 16; i += 1) {
    material.draw(fold, translation(i * 0.42, 3.5, -2.6), { tint: [0.8, 0.3, 0.32] });
  }
  material.draw(step, translation(0, 0.125, 0), { tint: [0.9, 0.85, 0.8] });
  material.draw(figure, translation(0, 0.25, 0), { tint: [0.92, 0.9, 0.88] });
  material.draw(head, translation(0, 2.05, 0), { tint: [0.92, 0.9, 0.88] });
  material.draw(block, translation(-2.6, 0.4, -0.6), { tint: [0.85, 0.85, 0.85] });
  material.draw(block, translation(2.6, 0.4, -0.4), { tint: [0.85, 0.85, 0.85] });
});
