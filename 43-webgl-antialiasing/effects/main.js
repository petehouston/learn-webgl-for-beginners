import { fitCanvas } from '/lib/canvas.js';
import { createEffect } from '/lib/effect.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, rotationZ, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createMultisample } from '/lib/multisample.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { cylinder, plane } from '/lib/shapes.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2', { antialias: false });
const painter = createPainter(gl);
const rough = createFramebuffer(gl, 16, 16);
const smooth = createMultisample(gl, 16, 16);

const both = createEffect(gl, `
uniform sampler2D left;
uniform sampler2D right;
void main() {
  vec3 c = uv.x < 0.5 ? texture(left, uv).rgb : texture(right, uv).rgb;
  c = mix(vec3(dot(c, vec3(0.21, 0.72, 0.07))), c, 1.4);              // any effect
  color = vec4(abs(uv.x - 0.5) < 0.0015 ? vec3(1.0) : c, 1.0);
}`);

const ground = createMesh(gl, plane(40, 40));
const picket = createMesh(gl, cylinder(0.035, 0.035, 1.5, 6));
const tip = createMesh(gl, cylinder(0.06, 0, 0.18, 6));
const rail = createMesh(gl, cylinder(0.03, 0.03, 9, 6));

function drawFence(aspect, time) {
  const turn = multiply(rotationX(0.12), rotationY(Math.sin(time * 0.3) * 0.5));
  const view = multiply(translation(0, -0.3, -5), turn);
  painter.begin(perspective(38, aspect, 0.1, 100), view, [0.78, 0.88, 0.95]);
  painter.draw(ground, translation(0, -0.75, 0), [0.55, 0.72, 0.45]);
  for (let i = -30; i <= 30; i += 1) {
    painter.draw(picket, translation(i * 0.15, 0, 0), [0.25, 0.27, 0.33]);
    painter.draw(tip, translation(i * 0.15, 0.84, 0), [0.25, 0.27, 0.33]);
  }
  for (const y of [-0.4, 0.55]) {
    const flat = multiply(translation(0, y, 0), rotationZ(Math.PI / 2));
    painter.draw(rail, flat, [0.25, 0.27, 0.33]);
  }
}

startLoop((time) => {
  fitCanvas(gl, 1);
  rough.resize(canvas.width, canvas.height);
  smooth.resize(canvas.width, canvas.height);
  drawFence(drawInto(gl, rough), time);
  drawFence(drawInto(gl, smooth), time);
  both(null, { left: rough.texture, right: smooth.resolve() });
});
