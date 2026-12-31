import { fitCanvas } from '/lib/canvas.js';
import { createEffect } from '/lib/effect.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { perspective } from '/lib/projection.js';
import { lookAt } from '/lib/view.js';
import { createHarbor } from '../looks/harbor.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
gl.getExtension('EXT_color_buffer_float');

const drawHarbor = createHarbor(gl);
const half = { format: gl.RGBA16F, depth: 'none' };
const scene = createFramebuffer(gl, 16, 16, { format: gl.RGBA16F });
const levels = [1, 2, 3, 4, 5].map(() => [
  createFramebuffer(gl, 16, 16, half), createFramebuffer(gl, 16, 16, half)
]);

const bright = createEffect(gl, `
uniform sampler2D picture;
void main() {
  vec3 c = texture(picture, uv).rgb;
  float strongest = max(c.r, max(c.g, c.b));
  color = vec4(c * smoothstep(1.05, 1.5, strongest), 1.0);
}`);

const blur = createEffect(gl, `
uniform sampler2D picture;
uniform vec2 direction;
void main() {
  vec3 sum = texture(picture, uv).rgb * 0.227;
  sum += (texture(picture, uv + direction * 1.385).rgb
        + texture(picture, uv - direction * 1.385).rgb) * 0.316;
  sum += (texture(picture, uv + direction * 3.231).rgb
        + texture(picture, uv - direction * 3.231).rgb) * 0.070;
  color = vec4(sum, 1.0);
}`);

const finish = createEffect(gl, `
uniform sampler2D picture;
uniform sampler2D glow0;
uniform sampler2D glow1;
uniform sampler2D glow2;
uniform sampler2D glow3;
uniform sampler2D glow4;
uniform float strength;
void main() {
  vec3 glow = texture(glow0, uv).rgb + texture(glow1, uv).rgb + texture(glow2, uv).rgb
    + texture(glow3, uv).rgb + texture(glow4, uv).rgb;
  vec3 c = texture(picture, uv).rgb + glow * strength;
  c = c / (1.0 + max(c - 0.8, 0.0) * 0.6);                        // tame very bright spots
  c *= 1.0 - smoothstep(0.4, 1.0, distance(uv, vec2(0.5))) * 0.6;
  color = vec4(c, 1.0);
}`);

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const { width, height } = canvas;
  scene.resize(width, height);
  levels.forEach((pair, i) => pair.forEach((target) =>
    target.resize(Math.max(1, width >> (i + 1)), Math.max(1, height >> (i + 1)))));

  // The scene
  drawInto(gl, scene);
  const eye = [Math.sin(time * 0.3) * 3, 2.6, 8.4];
  drawHarbor(perspective(42, aspect, 0.1, 100), lookAt(eye, [0, 1.5, 0]), eye, time);

  // The bright parts, smaller and smaller
  let source = scene.texture;
  levels.forEach(([a, b], i) => {
    if (i === 0) bright(b, { picture: source });
    else blur(b, { picture: source, direction: [0, 0] });
    blur(a, { picture: b.texture, direction: [1 / a.width, 0] });
    blur(b, { picture: a.texture, direction: [0, 1 / a.height] });
    source = b.texture;
  });

  // Everything together, onto the canvas
  finish(null, {
    picture: scene.texture,
    strength: time % 4 < 2 ? 0.55 : 0,
    ...Object.fromEntries(levels.map(([, b], i) => [`glow${i}`, b.texture]))
  });
});
