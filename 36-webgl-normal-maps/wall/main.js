import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';
import { plane } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const material = createMaterial(gl, `
uniform sampler2D picture;
uniform sampler2D normalMap;
uniform sampler2D roughnessMap;
uniform vec3 lamp;
uniform float strength;

// Turns the direction from the map into a direction in the world
vec3 bend(vec3 n, vec3 map) {
  vec3 dx = dFdx(place);
  vec3 dy = dFdy(place);
  vec2 du = dFdx(spot);
  vec2 dv = dFdy(spot);
  vec3 tangent = normalize(dx * dv.y - dy * du.y);
  vec3 bitangent = normalize(cross(n, tangent));
  if (dot(bitangent, dy * du.x - dx * dv.x) < 0.0) bitangent = -bitangent;
  tangent = cross(bitangent, n) * sign(dot(cross(bitangent, n), tangent));
  return normalize(tangent * map.x + bitangent * map.y + n * map.z);
}

void main() {
  vec2 uv = spot * vec2(3.0, 1.5);
  vec3 map = texture(normalMap, uv).xyz * 2.0 - 1.0;
  map.xy *= place.x > 0.0 ? strength : 0.0;
  vec3 n = bend(normalize(facing), map);

  vec3 paint = toLinear(texture(picture, uv).rgb);
  vec3 way = lamp - place;
  vec3 toLight = normalize(way);
  vec3 halfway = normalize(toLight + normalize(eye - place));
  float roughness = texture(roughnessMap, uv).g;
  float power = 2.0 / pow(roughness, 4.0);
  float shine = pow(max(dot(n, halfway), 0.0), power) * (power + 8.0) / 25.0 * 0.05;
  float light = max(dot(n, toLight), 0.0) * 5.0 / (dot(way, way) + 0.3);
  vec3 total = paint * (0.05 + light) + shine * light;
  if (abs(place.x) < 0.012) total = vec3(1.0);
  color = vec4(toScreen(total / (total + 0.7) * 1.35), 1.0);
}`);

const files = ['bricks-color', 'bricks-normal', 'bricks-roughness'];
const [picture, normalMap, roughnessMap] = await Promise.all(files.map((file) =>
  loadTexture(gl, `/textures/${file}.webp`, { repeat: true })));
const wall = createMesh(gl, plane(8, 4));

gl.enable(gl.DEPTH_TEST);
startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const eye = [Math.sin(time * 0.4) * 0.8, 0, 4.2];
  const lamp = [Math.sin(time * 0.8) * 2.4, Math.cos(time * 1.6) * 0.8, 0.75];
  const view = lookAt(eye, [0, 0, 0]);
  material.use({ projection: perspective(45, aspect, 0.1, 100), view, eye });
  material.draw(wall, multiply(translation(0, 0, 0), rotationX(Math.PI / 2)), {
    picture, normalMap, roughnessMap, lamp, strength: 1.4
  });
});
