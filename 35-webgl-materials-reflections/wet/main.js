import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { plane, sphere } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const material = createMaterial(gl, `
uniform vec3 lamp;
uniform sampler2D picture;
uniform sampler2D roughnessMap;
uniform float glow;
void main() {
  if (glow > 0.0) { color = vec4(1.0, 0.9, 0.7, 1.0); return; }
  vec3 n = normalize(facing);
  vec3 paint = toLinear(texture(picture, place.xz * 0.35).rgb);
  float roughness = 0.35;
  if (place.x > 0.0) roughness = texture(roughnessMap, place.xz * 0.35).g;

  vec3 way = lamp - place;
  vec3 toLight = normalize(way);
  vec3 halfway = normalize(toLight + normalize(eye - place));
  float falloff = 6.0 / (dot(way, way) + 0.3);
  float power = 2.0 / max(pow(roughness, 4.0), 0.001);
  float shine = pow(max(dot(n, halfway), 0.0), power) * (power + 8.0) / 25.0;
  float sun = max(dot(n, toLight), 0.0);
  vec3 total = paint * (0.02 + sun * falloff) + shine * 0.06 * sun * falloff;
  if (abs(place.x) < 0.02) total = vec3(1.0, 0.5, 0.2);
  color = vec4(toScreen(total / (total + 0.7) * 1.3), 1.0);
}`);

const files = ['wood-color', 'wood-roughness'];
const [picture, roughnessMap] = await Promise.all(files.map((file) =>
  loadTexture(gl, `/textures/${file}.webp`, { repeat: true })));
const floor = createMesh(gl, plane(12, 12));
const bulb = createMesh(gl, sphere(0.09, 24, 16));

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.02, 0.02, 0.03, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const eye = [0, 2, 4.6];
  const lamp = [Math.sin(time * 0.9) * 2.2, 0.9, -0.6 + Math.cos(time * 0.9) * 0.5];
  const view = lookAt(eye, [0, 0, 0]);
  material.use({ projection: perspective(42, aspect, 0.1, 100), view, eye });
  material.set({ lamp, picture, roughnessMap });
  material.draw(floor, translation(0, 0, 0), { glow: 0 });
  material.draw(bulb, translation(...lamp), { glow: 1 });
});
