import { fitCanvas } from '/lib/canvas.js';
import { createBlock } from '/lib/block.js';
import { createInstances } from '/lib/instances.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { grid, plane } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, { distance: 12, target: [0, 0.4, 0], pitch: 0.32 });

// The same text at the start of every shader
const common = `#version 300 es
precision highp float;
layout(std140) uniform Scene {
  mat4 projection;
  mat4 view;
  vec3 eye;
  float time;
  vec3 toLight;
  float day;
  vec3 skyColor;
  float fogDensity;
  vec3 sunColor;
};
vec3 light(vec3 n) {
  return skyColor * (0.3 + n.y * 0.25) + sunColor * max(dot(n, toLight), 0.0);
}
vec3 fog(vec3 paint, vec3 place) {
  float far = max(distance(eye, place) - 9.0, 0.0);
  return pow(mix(paint, skyColor, 1.0 - exp(-far * fogDensity)), vec3(1.0 / 2.2));
}
`;

const height = (x, z) => 2.1 * Math.exp(-(x * x + z * z) / 11)
  + Math.sin(x * 1.3) * Math.cos(z * 1.1) * 0.25 - 0.5;

const land = {
  program: createProgram(gl, `${common}
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
out vec3 place;
out vec3 facing;
void main() {
  place = position;
  facing = normal;
  gl_Position = projection * view * vec4(position, 1.0);
}`, `${common}
in vec3 place;
in vec3 facing;
out vec4 color;
void main() {
  vec3 sand = vec3(0.75, 0.6, 0.36);
  vec3 paint = mix(sand, vec3(0.16, 0.33, 0.09), smoothstep(0.12, 0.3, place.y));
  color = vec4(fog(paint * light(normalize(facing)), place), 1.0);
}`),
  mesh: createMesh(gl, grid(110, 110, (u, v) => {
    const x = (u - 0.5) * 15;
    const z = (0.5 - v) * 15;
    const normal = normalize([
      height(x - 0.02, z) - height(x + 0.02, z),
      0.04,
      height(x, z - 0.02) - height(x, z + 0.02)
    ]);
    return { position: [x, height(x, z), z], normal };
  }))
};

const water = {
  program: createProgram(gl, `${common}
layout(location = 0) in vec3 position;
out vec3 place;
void main() {
  place = position;
  gl_Position = projection * view * vec4(position, 1.0);
}`, `${common}
in vec3 place;
out vec4 color;
void main() {
  vec3 n = normalize(vec3(
    sin(place.x * 2.3 + time * 1.3) * 0.06 + sin(place.z * 5.1 - time) * 0.04, 1.0,
    cos(place.z * 2.9 + time * 1.1) * 0.06 + sin(place.x * 4.7 + time) * 0.04));
  vec3 look = normalize(place - eye);
  float edge = pow(1.0 - max(dot(-look, n), 0.0), 3.0);
  float glitter = pow(max(dot(reflect(look, n), toLight), 0.0), 220.0) * 3.0;
  vec3 paint = mix(vec3(0.01, 0.13, 0.17) * light(vec3(0, 1, 0)) * 2.0, skyColor, edge);
  color = vec4(fog(paint + sunColor * glitter, place), 1.0);
}`),
  mesh: createMesh(gl, plane(120, 120))
};

const blades = [];
for (let i = 0; blades.length < 9000 * 4; i += 1) {
  const x = ((i * 0.7549) % 1) * 11 - 5.5;
  const z = ((i * 0.5698) % 1) * 11 - 5.5;
  if (height(x, z) > 0.28) blades.push(x, height(x, z), z, 0.2 + ((i * 0.618) % 1) * 0.22);
}
const blade = createMesh(gl, {
  position: [-0.03, 0, 0, 0.03, 0, 0, 0, 1, 0], indices: [0, 1, 2]
});
const grass = {
  program: createProgram(gl, `${common}
layout(location = 0) in vec3 position;
layout(location = 4) in vec4 copyPlace;
out vec3 place;
out float tip;
void main() {
  float a = copyPlace.x * 91.0 + copyPlace.z * 57.0;
  vec3 p = vec3(position.x * cos(a), position.y * copyPlace.w, position.x * sin(a));
  float wind = sin(time * 2.2 + copyPlace.x * 1.4 + copyPlace.z) * 0.5 + 0.5;
  p.x += position.y * position.y * wind * 0.13;
  place = p + copyPlace.xyz;
  tip = position.y;
  gl_Position = projection * view * vec4(place, 1.0);
}`, `${common}
in vec3 place;
in float tip;
out vec4 color;
void main() {
  vec3 paint = mix(vec3(0.1, 0.24, 0.05), vec3(0.42, 0.62, 0.16), tip);
  color = vec4(fog(paint * light(vec3(0.0, 1.0, 0.0)), place), 1.0);
}`),
  mesh: createInstances(gl, blade, { place: { location: 4, size: 4, data: blades } })
};

const scene = createBlock(gl, land.program, 'Scene', 0);
const materials = [land, water, grass];
for (const { program } of materials) scene.connect(program);

const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  orbit.goal.yaw = time * 0.12;
  const a = time * 0.35 + 0.9;
  const day = Math.min(1, Math.max(0, Math.sin(a) * 1.6));
  const skyColor = mix([0.75, 0.3, 0.2], [0.42, 0.66, 0.92], day);

  // One call for all three programs
  scene.set({
    projection: perspective(42, aspect, 0.1, 150),
    view: orbit.update(delta),
    eye: orbit.eye,
    toLight: normalize([Math.cos(a), Math.abs(Math.sin(a)) + 0.12, -0.55]),
    sunColor: mix([1.2, 0.5, 0.2], [1.3, 1.2, 1.0], day),
    fogDensity: 0.035,
    skyColor,
    time,
    day
  });

  gl.clearColor(...skyColor.map((value) => value ** (1 / 2.2)), 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  for (const { program, mesh } of materials) {
    gl.useProgram(program);
    mesh.draw();
  }
});
