import { fitCanvas } from '/lib/canvas.js';
import { createEffect } from '/lib/effect.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { perspective } from '/lib/projection.js';
import { lookAt } from '/lib/view.js';
import { createHarbor } from './harbor.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const drawHarbor = createHarbor(gl);
const scene = createFramebuffer(gl, 16, 16);

const looks = createEffect(gl, `
uniform sampler2D picture;
uniform float time;
float gray(vec3 c) { return dot(c, vec3(0.21, 0.72, 0.07)); }
float random(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 grid = uv * vec2(3.0, 2.0);
  vec2 cell = floor(grid);
  vec2 spot = fract(grid);
  vec3 c = texture(picture, spot).rgb;
  float number = cell.x + (1.0 - cell.y) * 3.0;

  if (number == 1.0) c = vec3(gray(c));                          // black and white
  if (number == 2.0) c = gray(c) * vec3(1.15, 0.95, 0.7) + 0.04; // sepia
  if (number == 3.0) c = mix(vec3(gray(c)), c, 1.7);             // strong colors
  if (number == 4.0) {                                           // vignette and grain
    c *= 1.0 - smoothstep(0.35, 0.85, distance(spot, vec2(0.5)));
    c += (random(spot + fract(time)) - 0.5) * 0.14;
  }
  if (number == 5.0) c = floor(pow(c, vec3(0.8)) * 4.0 + 0.5) / 4.0;     // poster

  vec2 border = min(spot, 1.0 - spot);
  color = vec4(min(border.x * 1.6, border.y) < 0.006 ? vec3(1.0) : c, 1.0);
}`);

startLoop((time) => {
  fitCanvas(gl);
  scene.resize(Math.ceil(canvas.width / 2), Math.ceil(canvas.height / 2));
  const aspect = drawInto(gl, scene) * (2 / 3);          // the shape of one cell
  const eye = [Math.sin(time * 0.3) * 3, 3.2, 9];
  drawHarbor(perspective(42, aspect, 0.1, 100), lookAt(eye, [0, 1, 0]), eye, time);
  looks(null, { picture: scene.texture, time });
});
