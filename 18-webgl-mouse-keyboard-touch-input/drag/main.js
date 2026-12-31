import { createProgram } from '/lib/program.js';
import { createMesh } from '/lib/mesh.js';
import { getUniforms } from '/lib/uniforms.js';
import { fitCanvas } from '/lib/canvas.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
canvas.style.touchAction = 'none';

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform float aspect;
uniform vec3 view;               // center and zoom
uniform vec3 place;              // center and radius
out vec2 local;
void main() {
  local = position;
  vec2 world = position * place.z + place.xy;
  vec2 p = (world - view.xy) * view.z;
  gl_Position = vec4(p.x / aspect, p.y, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 local;
uniform vec3 tint;
uniform bool active_one;
out vec4 color;
void main() {
  float far = length(local);
  if (far > 1.0) discard;
  float stripe = step(0.5, fract(far * 2.5));
  color = vec4(tint * (0.8 + 0.2 * stripe), 1.0);
  if (active_one && far > 0.9) color.rgb = vec3(1.0);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, { position: [-1, -1, 1, -1, -1, 1, 1, 1] }, { position: 2 });

const disks = [
  { x: -0.9, y: 0.2, radius: 0.42, tint: [0.92, 0.42, 0.4] },
  { x: -0.2, y: -0.35, radius: 0.3, tint: [0.98, 0.76, 0.35] },
  { x: 0.5, y: 0.3, radius: 0.36, tint: [0.35, 0.72, 0.65] },
  { x: 1.05, y: -0.4, radius: 0.25, tint: [0.45, 0.5, 0.9] }
];
const view = { x: 0, y: 0, zoom: 1 };
const pointers = new Map();      // all fingers on the screen
let held = null;

function draw() {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.13, 0.14, 0.2, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.aspect, aspect);
  gl.uniform3f(u.view, view.x, view.y, view.zoom);
  for (const disk of disks) {
    gl.uniform3f(u.place, disk.x, disk.y, disk.radius);
    gl.uniform3fv(u.tint, disk.tint);
    gl.uniform1i(u.active_one, disk === held?.disk);
    square.draw(gl.TRIANGLE_STRIP);
  }
}

function toWorld(event) {
  const box = canvas.getBoundingClientRect();
  const x = (((event.clientX - box.left) / box.width) * 2 - 1) * (box.width / box.height);
  const y = 1 - ((event.clientY - box.top) / box.height) * 2;
  return [x / view.zoom + view.x, y / view.zoom + view.y];
}

// Zoom, and keep the point under the mouse where it is
function zoomAt(event, factor) {
  const [x, y] = toWorld(event);
  const zoom = Math.min(8, Math.max(0.3, view.zoom * factor));
  view.x = x - ((x - view.x) * view.zoom) / zoom;
  view.y = y - ((y - view.y) * view.zoom) / zoom;
  view.zoom = zoom;
  draw();
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, event);
  const [x, y] = toWorld(event);
  const disk = disks.findLast((d) => Math.hypot(x - d.x, y - d.y) < d.radius);
  if (disk) {
    disks.push(...disks.splice(disks.indexOf(disk), 1));      // bring it to the front
    held = { disk, dx: disk.x - x, dy: disk.y - y };
  } else {
    held = { x, y };                          // the empty space moves the view
  }
  draw();
});

canvas.addEventListener('pointermove', (event) => {
  if (!pointers.has(event.pointerId)) return;
  if (pointers.size === 2) return pinch(event);
  const [x, y] = toWorld(event);
  if (held?.disk) {
    held.disk.x = x + held.dx;
    held.disk.y = y + held.dy;
  } else if (held) {
    view.x += held.x - x;
    view.y += held.y - y;
  }
  draw();
});

function pinch(event) {
  const other = [...pointers.values()].find((p) => p.pointerId !== event.pointerId);
  const old = pointers.get(event.pointerId);
  const gap = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  held = null;
  zoomAt(other, gap(event, other) / Math.max(1, gap(old, other)));
  pointers.set(event.pointerId, event);
}

function release(event) {
  pointers.delete(event.pointerId);
  held = null;
  draw();
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  zoomAt(event, Math.exp(-event.deltaY * 0.0015));
}, { passive: false });

new ResizeObserver(draw).observe(canvas);
