import { fitCanvas } from '/lib/canvas.js';
import { drawModel, loadModel } from '/lib/gltf.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { cylinder } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 8.5, target: [0, 1, 0], pitch: 0.2, yaw: 0.7, low: 0.02
});

const material = createMaterial(gl, `
uniform vec3 toLight;
uniform vec3 tint;
uniform vec3 glow;
uniform float metalness;
uniform float roughness;

vec3 surroundings(vec3 d, float blur) {
  float soft = 0.03 + blur * 0.9;
  vec3 light = mix(vec3(0.3, 0.2, 0.15), vec3(0.75, 0.85, 1.0), smoothstep(-soft, soft, d.y));
  float lamp = smoothstep(0.7 - blur * 0.5, 0.75 + blur * 0.4, d.y);
  return light + lamp * 1.6 * (1.0 - blur * 0.8);
}

void main() {
  vec3 n = normalize(facing);
  vec3 toEye = normalize(eye - place);
  if (dot(n, toEye) < 0.0) n = -n;                       // thin things have two sides
  vec3 halfway = normalize(toLight + toEye);
  float sun = max(dot(n, toLight), 0.0);
  float power = 2.0 / max(pow(roughness, 4.0), 0.001);
  float shine = pow(max(dot(n, halfway), 0.0), power) * (power + 2.0) / 8.0;

  vec3 straight = mix(vec3(0.04), tint, metalness);
  vec3 edge = straight + (1.0 - straight) * pow(1.0 - max(dot(n, toEye), 0.0), 5.0)
    * (1.0 - roughness);
  vec3 total = tint * (1.0 - metalness) * (surroundings(n, 1.0) * 0.55 + sun * 1.3);
  total += edge * surroundings(reflect(-toEye, n), roughness) + straight * shine * sun;
  total += glow * 1.5;
  color = vec4(toScreen(total / (total + 0.8) * 1.45), 1.0);
}`);

const van = await loadModel(gl, '/models/van.glb');
const floor = createMesh(gl, cylinder(3.4, 3.4, 0.12, 96));
console.log(van.nodes.length, 'nodes,', van.json.materials.length, 'materials');

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.96, 0.8, 0.62, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = 0.7 + time * 0.35;

  van.root.position = [0, Math.abs(Math.sin(time * 9)) * 0.012, 0];
  van.root.update();
  const view = orbit.update(delta);
  material.use({ projection: perspective(36, aspect, 0.1, 100), view, eye: orbit.eye });
  material.set({ toLight: normalize([0.5, 0.9, 0.6]) });
  material.draw(floor, translation(0, -0.06, 0), {
    tint: [0.42, 0.2, 0.1], glow: [0, 0, 0], metalness: 0, roughness: 0.6
  });
  drawModel(material, van.root);
});
