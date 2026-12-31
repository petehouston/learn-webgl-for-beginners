import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { cylinder, join, plane } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const material = createMaterial(gl, `
uniform vec3 tint;
uniform vec3 fogColor;
uniform float kind;
void main() {
  vec3 n = normalize(facing);
  float sun = max(dot(n, normalize(vec3(0.6, 0.7, 0.4))), 0.0);
  vec3 sky = mix(vec3(0.16, 0.13, 0.1), vec3(0.3, 0.36, 0.42), n.y * 0.5 + 0.5);
  vec3 lit = toLinear(tint) * (sky + sun * vec3(0.9, 0.8, 0.65));

  float far = distance(eye, place);
  float amount = smoothstep(6.0, 40.0, far);
  if (kind > 0.5) amount = 1.0 - exp(-0.05 * far);
  if (kind > 1.5) amount = 1.0 - exp(-pow(0.045 * far, 2.0));
  color = vec4(toScreen(mix(lit, fogColor, amount)), 1.0);
}`);

const lift = ({ position, ...rest }, y) => ({
  ...rest, position: position.map((value, i) => (i % 3 === 1 ? value + y : value))
});
const fir = createMesh(gl, join(
  lift(cylinder(1.1, 0, 1.8, 16), 1.7), lift(cylinder(0.85, 0, 1.6, 16), 2.8),
  lift(cylinder(0.6, 0, 1.4, 16), 3.8)
));
const trunk = createMesh(gl, cylinder(0.18, 0.12, 1.2, 10));
const ground = createMesh(gl, plane(120, 140));

const trees = [];
for (let i = 0; i < 260; i += 1) {
  const x = ((i * 0.7549) % 1) * 36 - 18;
  const z = -((i * 0.5698) % 1) * 75;
  if (Math.abs(x) > 1.6) trees.push([x, z, 0.8 + ((i * 7) % 10) * 0.06]);
}
const fogColor = [0.62, 0.7, 0.74];

gl.enable(gl.DEPTH_TEST);
gl.enable(gl.SCISSOR_TEST);
startLoop((time) => {
  fitCanvas(gl);
  const width = Math.floor(canvas.width / 3);
  gl.clearColor(...fogColor.map((value) => value ** (1 / 2.2)), 1);
  const walk = -((time * 1.6) % 22);
  const eye = [Math.sin(time * 0.5) * 0.3, 1.8, 4 + walk];
  const camera = {
    projection: perspective(55, width / canvas.height, 0.1, 200),
    view: lookAt(eye, [eye[0], 2, eye[2] - 10]),
    eye
  };
  for (let kind = 0; kind < 3; kind += 1) {
    gl.viewport(kind * width, 0, width - 4, canvas.height);
    gl.scissor(kind * width, 0, width - 4, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    material.use(camera, { kind, fogColor });
    material.draw(ground, translation(0, 0, -50), { tint: [0.45, 0.52, 0.33] });
    for (const [x, z, size] of trees) {
      const model = multiply(translation(x, 0, z), scaling(size));
      const foot = multiply(model, translation(0, 0.6, 0));
      material.draw(trunk, foot, { tint: [0.42, 0.3, 0.24] });
      material.draw(fir, model, { tint: [0.2, 0.42, 0.3] });
    }
  }
});
