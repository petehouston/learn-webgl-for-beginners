import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMaterial, standardVertex } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { box, sphere, torus } from '/lib/shapes.js';
import { createTangents } from '/lib/tangents.js';
import { loadTexture } from '/lib/texture.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

// The tangent takes the place of the vertex color, slot 3
const vertex = standardVertex
  .replace('uniform mat4 projection;', `layout(location = 3) in vec3 tangent;
out vec3 along;
uniform mat4 projection;`)
  .replace('spot = uv;', 'spot = uv; along = mat3(model) * tangent;');

const material = createMaterial(gl, `
in vec3 along;
uniform sampler2D picture;
uniform sampler2D normalMap;
uniform vec3 toLight;
uniform vec2 repeat;
void main() {
  vec3 n = normalize(facing);
  vec3 t = normalize(along - n * dot(n, along));
  vec3 map = texture(normalMap, spot * repeat).xyz * 2.0 - 1.0;
  n = normalize(mat3(t, cross(n, t), n) * map);

  vec3 paint = toLinear(texture(picture, spot * repeat).rgb);
  vec3 halfway = normalize(toLight + normalize(eye - place));
  float light = max(dot(n, toLight), 0.0);
  float shine = pow(max(dot(n, halfway), 0.0), 40.0) * 0.35 * light;
  vec3 ambient = mix(vec3(0.1, 0.09, 0.08), vec3(0.2, 0.24, 0.32), n.y * 0.5 + 0.5);
  color = vec4(toScreen(paint * (ambient + light * 1.1) + shine), 1.0);
}`, vertex);

function createBumpyMesh(shape) {
  return createMesh(gl, { ...shape, tint: createTangents(shape) }, { tint: 3 });
}

async function load(name) {
  const [picture, normalMap] = await Promise.all(['color', 'normal'].map((kind) =>
    loadTexture(gl, `/textures/${name}-${kind}.webp`, { repeat: true })));
  return { picture, normalMap };
}

const things = [
  { mesh: createBumpyMesh(sphere(0.85, 64, 40)), maps: await load('bricks'), repeat: [2, 1] },
  { mesh: createBumpyMesh(box(1.25, 1.25, 1.25)), maps: await load('wood'), repeat: [1, 1] },
  { mesh: createBumpyMesh(torus(0.68, 0.33)), maps: await load('rust'), repeat: [3, 1] }
];

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.2, 0.22, 0.27, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  material.use({
    projection: perspective(32, aspect, 0.1, 100), view: translation(0, 0, -7), eye: [0, 0, 7]
  });
  material.set({ toLight: normalize([Math.sin(time) * 1.2, 0.7, 0.7]) });
  things.forEach(({ mesh, maps, repeat }, i) => {
    const place = translation((i - 1) * 2.25, 0, 0);
    const turn = multiply(rotationX(0.45), rotationY(time * 0.35));
    material.draw(mesh, multiply(place, turn), { ...maps, repeat });
  });
});
