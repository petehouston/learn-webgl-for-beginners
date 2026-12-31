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
  distance: 8.5, target: [0, 1, 0], pitch: 0.25, yaw: 0.7
});
const views = [
  '1 Normal picture', '2 Normals', '3 Depth', '4 Position', '5 Front and back', '6 Light'
];

const material = createMaterial(gl, `
uniform int show;
uniform vec3 toLight;
uniform vec3 tint;
void main() {
  vec3 n = normalize(facing);
  float light = 0.35 + 0.65 * max(dot(n, toLight), 0.0);
  color = vec4(toScreen(tint * light), 1.0);

  if (show == 1) color.rgb = n * 0.5 + 0.5;
  if (show == 2) color.rgb = vec3(1.0 - (distance(place, eye) - 5.0) / 7.0);
  if (show == 3) color.rgb = fract(place);
  if (show == 4) color.rgb = gl_FrontFacing ? vec3(0.3, 0.7, 0.4) : vec3(0.9, 0.2, 0.3);
  if (show == 5) color.rgb = vec3(light);
  if (any(isnan(color))) color = vec4(1.0, 0.0, 1.0, 1.0);
}`);

const van = await loadModel(gl, '/models/van.glb');
const floor = createMesh(gl, cylinder(3.4, 3.4, 0.12, 96));
const label = document.body.appendChild(document.createElement('p'));
label.style.cssText = 'position:fixed;left:24px;top:14px;margin:0;font:700 24px sans-serif';
let show = 0;
addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '6') show = Number(event.key) - 1;
});

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.9, 0.88, 0.84, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = 0.7 + time * 0.4;
  label.textContent = views[show];
  van.root.update();
  material.use({
    projection: perspective(36, aspect, 0.1, 100), view: orbit.update(delta), eye: orbit.eye
  });
  gl.uniform1i(gl.getUniformLocation(material.program, 'show'), show);
  material.set({ toLight: normalize([0.5, 0.9, 0.6]) });
  material.draw(floor, translation(0, -0.06, 0), { tint: [0.42, 0.2, 0.1] });
  drawModel(material, van.root);
});
