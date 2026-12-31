import { fitCanvas } from '/lib/canvas.js';
import { drawModel, loadModel } from '/lib/gltf.js';
import { loadFiles } from '/lib/load.js';
import { startLoop } from '/lib/loop.js';
import { createMaterial } from '/lib/material.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';

const canvas = document.querySelector('#canvas');
const screen = document.querySelector('#loading');
const bar = document.querySelector('progress');
const message = document.querySelector('#message');

const gl = canvas.getContext('webgl2', { powerPreference: 'high-performance' });
if (!gl) {
  document.body.classList.add('fallback');
  throw new Error('No WebGL 2');
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const orbit = createOrbit(canvas, {
  distance: 15, target: [0, 1.9, 0], pitch: 0.3, yaw: 0.5
});
const files = ['/models/island.glb'];
let progress = 0;
let shown = 0;
let scene = null;

// Everything that lives on the graphics card is created here, and only here
async function createScene(addresses) {
  const material = createMaterial(gl, `
uniform sampler2D picture;
void main() {
  color = vec4(texture(picture, spot).rgb, 1.0);
}`);
  const island = await loadModel(gl, addresses.get('/models/island.glb'));
  return {
    draw(camera, time) {
      gl.enable(gl.DEPTH_TEST);
      island.root.position = [0, Math.sin(time * 1.2) * 0.12, 0];
      island.root.update();
      material.use(camera);
      drawModel(material, island.root);
    }
  };
}

const addresses = await loadFiles(files, (value) => { progress = value; });
scene = await createScene(addresses);

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();                              // yes, I want it back
  scene = null;
  canvas.style.visibility = 'hidden';
  message.textContent = 'The graphics card is taking a break';
});
canvas.addEventListener('webglcontextrestored', async () => {
  scene = await createScene(addresses);
  message.textContent = '';
  canvas.style.visibility = '';
});
canvas.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') orbit.goal.yaw -= 0.2;
  else if (event.key === 'ArrowRight') orbit.goal.yaw += 0.2;
  else return;
  event.preventDefault();
});

const breaker = gl.getExtension('WEBGL_lose_context');
document.querySelector('#break').addEventListener('click', () => {
  breaker.loseContext();
  setTimeout(() => breaker.restoreContext(), 1500);
});

startLoop((time, delta) => {
  shown = Math.min(progress, shown + delta * 0.8);
  bar.value = shown;
  if (shown >= 1 && scene) screen.classList.add('done');
  if (!scene) return;
  const aspect = fitCanvas(gl);
  if (!calm.matches) orbit.goal.yaw += delta * 0.4;
  gl.clearColor(0.58, 0.8, 0.9, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const view = orbit.update(delta);
  scene.draw({ projection: perspective(38, aspect, 0.1, 100), view, eye: orbit.eye }, time);
});
