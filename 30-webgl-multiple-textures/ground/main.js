import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { grid } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';
import { getUniforms } from '/lib/uniforms.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

function height(x, z) {
  const hill = 2.1 * Math.exp(-((x - 0.8) ** 2 + (z + 0.6) ** 2) / 2.4);
  const second = 1.1 * Math.exp(-((x + 2.4) ** 2 + (z - 0.2) ** 2) / 1.4);
  return hill + second + Math.sin(x * 2.3) * Math.cos(z * 2.9) * 0.09;
}
const land = createMesh(gl, grid(120, 90, (u, v) => {
  const x = (u - 0.5) * 9;
  const z = (0.5 - v) * 6.5;
  const e = 0.01;
  const normal = normalize([
    height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)
  ]);
  return { position: [x, height(x, z), z], normal };
}));

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
uniform mat4 projection;
uniform mat4 view;
out vec3 world;
out vec3 direction;
void main() {
  gl_Position = projection * view * vec4(position, 1.0);
  world = position;
  direction = normal;
}`, `#version 300 es
precision highp float;
in vec3 world;
in vec3 direction;
uniform sampler2D grass;
uniform sampler2D rock;
uniform sampler2D path;
out vec4 color;

void main() {
  vec3 n = normalize(direction);
  vec2 spot = world.xz;
  vec3 green = texture(grass, spot * 0.6).rgb;
  vec3 stone = texture(rock, spot * 0.5).rgb;
  vec3 tiles = texture(path, spot * 1.2).rgb;

  // Steep places get stone. The grass texture itself makes the border rough
  float steep = 1.0 - n.y;
  float rough = (green.g - 0.4) * 0.35;
  vec3 paint = mix(green, stone, smoothstep(0.22, 0.32, steep + rough));

  // A winding path in front of the hills
  float middle = 2.1 + sin(world.x * 1.1) * 0.45;
  float far = abs(world.z - middle);
  paint = mix(paint, tiles, 1.0 - smoothstep(0.3, 0.36, far + rough * 0.4));

  float sun = max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0);
  color = vec4(paint * (0.45 + 0.8 * sun), 1.0);
}`);
const u = getUniforms(gl, program);

const files = { grass: 'grass-color', rock: 'rock-color', path: 'tiles-color' };
gl.useProgram(program);
const textures = await Promise.all(Object.values(files).map((file) =>
  loadTexture(gl, `/textures/${file}.webp`, { repeat: true })));
Object.keys(files).forEach((name, unit) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
  gl.uniform1i(u[name], unit);
});

const orbit = createOrbit(canvas, {
  distance: 7.5, target: [0, 0.5, 0], pitch: 0.42, yaw: -0.2
});
gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.72, 0.86, 0.95, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(u.projection, false, perspective(45, aspect, 0.1, 100));
  orbit.goal.yaw = Math.sin(time * 0.5) * 0.7;
  gl.uniformMatrix4fv(u.view, false, orbit.update(delta));
  land.draw();
});
