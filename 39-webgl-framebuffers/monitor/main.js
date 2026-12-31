import { fitCanvas } from '/lib/canvas.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const picture = createFramebuffer(gl, 512, 320);

const screenMaterial = createMaterial(gl, `
uniform sampler2D picture;
uniform float time;
void main() {
  vec3 seen = texture(picture, spot).rgb;
  float gray = dot(seen, vec3(0.3, 0.6, 0.1));
  float line = 0.85 + 0.15 * sin(spot.y * 420.0 + time * 8.0);
  float edge = 1.0 - smoothstep(0.35, 0.75, distance(spot, vec2(0.5)));
  float dot2 = step(distance(spot * vec2(1.6, 1.0), vec2(0.12, 0.9)), 0.025);
  float red = dot2 * step(0.5, fract(time));
  color = vec4(vec3(0.45, 1.0, 0.65) * gray * line * edge * 1.4 + vec3(red, 0.0, 0.0), 1.0);
}`);

const floor = createMesh(gl, plane(9, 7));
const wall = createMesh(gl, box(9, 3.4, 0.1));
const side = createMesh(gl, box(0.1, 3.4, 7));
const desk = createMesh(gl, box(2.8, 0.1, 1.1));
const leg = createMesh(gl, box(0.1, 1, 0.9));
const frame = createMesh(gl, box(2.1, 1.35, 0.12));
const screen = createMesh(gl, plane(1.92, 1.2));
const foot = createMesh(gl, cylinder(0.3, 0.12, 0.35, 24));
const vacuum = createMesh(gl, cylinder(0.42, 0.4, 0.18, 40));
const button = createMesh(gl, sphere(0.1, 20, 12));
const plant = createMesh(gl, sphere(0.55, 24, 14));
const pot = createMesh(gl, cylinder(0.25, 0.36, 0.5, 24));
const rug = createMesh(gl, cylinder(1.4, 1.4, 0.02, 48));

const paper = [0.93, 0.83, 0.72];
function drawRoom(time) {
  painter.draw(floor, translation(0, 0, 0), [0.68, 0.48, 0.38]);
  painter.draw(wall, translation(0, 1.7, -3.5), paper);
  painter.draw(side, translation(-4.5, 1.7, 0), [0.87, 0.74, 0.64]);
  painter.draw(side, translation(4.5, 1.7, 0), [0.87, 0.74, 0.64]);
  painter.draw(rug, translation(-1.3, 0.01, -0.8), [0.35, 0.55, 0.6]);
  painter.draw(desk, translation(1.6, 1, -2.4), [0.95, 0.93, 0.9]);
  for (const x of [0.3, 2.9]) painter.draw(leg, translation(x, 0.5, -2.4), [0.4, 0.42, 0.5]);
  painter.draw(foot, translation(1.6, 1.2, -2.5), [0.25, 0.27, 0.33]);
  painter.draw(frame, translation(1.6, 2, -2.5), [0.25, 0.27, 0.33]);
  painter.draw(pot, translation(-3.8, 0.25, -2.8), [0.85, 0.45, 0.35]);
  painter.draw(plant, translation(-3.8, 0.95, -2.8), [0.35, 0.6, 0.38]);

  const a = time * 0.7;
  const x = -1.1 + Math.sin(a) * 1.9;
  const z = -0.7 + Math.sin(a * 2) * 0.9;
  const car = multiply(translation(x, 0.12, z), rotationY(a));
  painter.draw(vacuum, car, [0.92, 0.92, 0.95]);
  painter.draw(button, multiply(car, translation(0, 0.1, 0.2)), [0.95, 0.35, 0.3]);
}

startLoop((time) => {
  fitCanvas(gl);

  // 1. What the camera on the ceiling sees, into the texture
  const cameraAspect = drawInto(gl, picture);
  painter.begin(perspective(75, cameraAspect, 0.1, 50),
    lookAt([4.2, 3.2, 3.2], [-1.4, 0, -0.3]), [0.1, 0.1, 0.1]);
  drawRoom(time);

  // 2. The room with the monitor, onto the canvas
  const aspect = drawInto(gl, null);
  const projection = perspective(48, aspect, 0.1, 50);
  const view = lookAt([Math.sin(time * 0.4) * 1.1, 2.4, 4.6], [0.2, 0.9, -2]);
  painter.begin(projection, view, [0.8, 0.7, 0.62]);
  drawRoom(time);
  screenMaterial.use({ projection, view }, { picture: picture.texture, time });
  screenMaterial.draw(screen, multiply(translation(1.6, 2, -2.43), rotationX(Math.PI / 2)));
});
