import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationY, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 10, target: [0, 0.6, 0], pitch: 0.42, yaw: 0.4
});

const material = createMaterial(gl, `
struct Lamp {
  vec3 place;
  vec3 tint;
  float reach;
};
uniform Lamp lamps[6];
uniform vec3 tint;
uniform sampler2D picture;
uniform float repeat;
uniform float glow;

float falloff(float far, float reach) {
  float edge = clamp(1.0 - pow(far / reach, 4.0), 0.0, 1.0);
  return edge * edge / (far * far + 0.1);
}

void main() {
  vec3 n = normalize(facing);
  vec3 paint = toLinear(tint);
  if (repeat > 0.0) paint *= toLinear(texture(picture, spot * repeat).rgb);

  vec3 light = vec3(0.012, 0.02, 0.05) * (n.y + 1.5);        // the night sky
  for (int i = 0; i < 6; i += 1) {
    vec3 way = lamps[i].place - place;
    float far = length(way);
    if (far > lamps[i].reach) continue;
    light += lamps[i].tint * max(dot(n, way / far), 0.0) * falloff(far, lamps[i].reach);
  }
  vec3 total = paint * light + toLinear(tint) * glow;
  total = total / (total + 0.8) * 1.3;                       // tame very bright spots
  color = vec4(toScreen(total), 1.0);
}`);

const [grass, tiles] = await Promise.all(['grass-color', 'tiles-color'].map((file) =>
  loadTexture(gl, `/textures/${file}.webp`, { repeat: true })));

const lawn = createMesh(gl, plane(16, 16));
const path = createMesh(gl, plane(1.6, 16));
const post = createMesh(gl, cylinder(0.07, 0.05, 1.3, 12));
const bulb = createMesh(gl, sphere(0.15, 24, 12));
const hat = createMesh(gl, cylinder(0.26, 0.02, 0.18, 24));
const bush = createMesh(gl, sphere(0.6, 32, 18));
const bench = createMesh(gl, box(1.3, 0.1, 0.4));
const foot = createMesh(gl, box(0.1, 0.35, 0.36));

const warm = [1, 0.62, 0.25];
const tints = [warm, [1, 0.35, 0.3], warm, [0.4, 0.75, 1], warm, [0.75, 0.45, 1]];
const lanterns = tints.map((tint, i) => ({
  tint, place: [i % 2 ? 1.25 : -1.25, 1.42, (Math.floor(i / 2) - 1) * 3.4]
}));
const bushes = Array.from({ length: 16 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const x = side * (2.6 + ((i * 7) % 5) * 0.75);
  const z = ((i * 11) % 16) * 0.9 - 6.6;
  return [x, z, 0.6 + ((i * 5) % 4) * 0.2];
});

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.03, 0.04, 0.09, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = 0.4 + Math.sin(time * 0.3) * 0.5;
  const view = orbit.update(delta);
  material.use({ projection: perspective(42, aspect, 0.1, 100), view, eye: orbit.eye });

  lanterns.forEach(({ tint, place }, i) => {
    const flicker = 5 + Math.sin(time * 9 + i * 2) * 0.35 + Math.sin(time * 23 + i) * 0.2;
    material.set({
      [`lamps[${i}].place`]: place,
      [`lamps[${i}].tint`]: tint.map((value) => value * flicker),
      [`lamps[${i}].reach`]: 6
    });
  });

  const white = [1, 1, 1];
  material.set({ picture: grass, repeat: 7, glow: 0 });
  material.draw(lawn, translation(0, 0, 0), { tint: white });
  material.set({ picture: tiles });
  material.draw(path, translation(0, 0.02, 0), { tint: [0.9, 0.85, 0.8], repeat: 1.5 });

  material.set({ repeat: 0 });
  for (const [x, z, size] of bushes) {
    const model = multiply(translation(x, size * 0.4, z), scaling(size, size * 0.85, size));
    material.draw(bush, model, { tint: [0.35, 0.62, 0.35] });
  }
  for (const [x, z] of [[-2, 1.7], [2, -1.7]]) {
    const place = multiply(translation(x, 0, z), rotationY(Math.PI / 2));
    material.draw(bench, multiply(place, translation(0, 0.4, 0)), { tint: [0.7, 0.5, 0.35] });
    for (const side of [-0.5, 0.5]) {
      const model = multiply(place, translation(side, 0.17, 0));
      material.draw(foot, model, { tint: [0.4, 0.4, 0.45] });
    }
  }
  for (const { tint, place: [x, y, z] } of lanterns) {
    material.draw(post, translation(x, 0.65, z), { tint: [0.35, 0.35, 0.4], glow: 0 });
    material.draw(hat, translation(x, y + 0.2, z), { tint: [0.35, 0.35, 0.4] });
    material.draw(bulb, translation(x, y, z), { tint, glow: 4 });
  }
});
