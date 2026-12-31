import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { createPainter } from '/lib/painter.js';
import { createParticles } from '/lib/particles.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { cylinder, lathe, plane } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);
const orbit = createOrbit(canvas, { distance: 9.8, target: [0, 2.1, 0], pitch: 0.22 });

const count = 100000;
const start = [];
for (let i = 0; i < count; i += 1) start.push(0, -10, 0, 0, 0, 0, (i / count) * 2.4);

const drops = createParticles(gl, {
  count,
  attributes: [['place', 3], ['speed', 3], ['age', 1]],
  start,
  step: `#version 300 es
  layout(location = 0) in vec3 place;
  layout(location = 1) in vec3 speed;
  layout(location = 2) in float age;
  uniform float delta;
  uniform float time;
  out vec3 newPlace;
  out vec3 newSpeed;
  out float newAge;

  float random(float n) { return fract(sin(n * 12.9898 + time * 7.31) * 43758.5453); }

  void main() {
    float id = float(gl_VertexID);
    newAge = age + delta;
    if (newAge > 2.4) {                                   // start again at the nozzle
      newAge -= 2.4;
      float a = random(id) * 6.2832;
      float jet = floor(random(id + 0.5) * 3.0);          // three rings of water
      float out2 = 0.25 + jet * 0.55 + random(id + 0.3) * 0.09;
      float up = 7.6 - jet * 1.35 + random(id + 0.7) * 0.25;
      newPlace = vec3(0.0, 1.55, 0.0);
      newSpeed = vec3(cos(a) * out2, up, sin(a) * out2);
      return;
    }
    newSpeed = speed + vec3(0.0, -9.81, 0.0) * delta;
    newPlace = place + newSpeed * delta;
    if (newPlace.y < 0.42 && newSpeed.y < 0.0) {          // splash
      newPlace.y = 0.42;
      newSpeed *= vec3(0.6, -0.16 * random(id + 0.9), 0.6);
    }
  }`
});

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 speed;
layout(location = 2) in float age;
uniform mat4 projection;
uniform mat4 view;
uniform float size;
out float bright;
void main() {
  gl_Position = projection * view * vec4(place, 1.0);
  gl_PointSize = max(size / gl_Position.w, 1.0);
  bright = 0.55 + 0.45 * smoothstep(-6.0, 6.0, speed.y);
}`, `#version 300 es
precision highp float;
in float bright;
out vec4 color;
void main() {
  float inside = 1.0 - smoothstep(0.3, 1.0, length(gl_PointCoord * 2.0 - 1.0));
  color = vec4(vec3(0.75, 0.9, 1.0) * bright, 1.0) * inside * 0.32;
}`);
const u = getUniforms(gl, program);

const ground = createMesh(gl, plane(40, 40));
const basin = createMesh(gl, lathe([[0, 0], [2.6, 0], [2.7, 0.5], [2.45, 0.5],
  [2.35, 0.3], [0, 0.3]], 64));
const pool = createMesh(gl, cylinder(2.4, 2.4, 0.02, 64));
const column = createMesh(gl, lathe([[0, 0.3], [0.5, 0.3], [0.2, 0.6], [0.16, 1.2],
  [0.42, 1.42], [0.42, 1.5], [0, 1.44]], 40));

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  drops.update({ delta: Math.min(delta, 0.03), time });

  orbit.goal.yaw = time * 0.15;
  const projection = perspective(42, aspect, 0.1, 100);
  const view = orbit.update(delta);
  painter.begin(projection, view, [0.3, 0.42, 0.52]);
  painter.draw(ground, translation(0, 0, 0), [0.36, 0.46, 0.4]);
  painter.draw(basin, translation(0, 0, 0), [0.75, 0.7, 0.66]);
  painter.draw(column, translation(0, 0, 0), [0.75, 0.7, 0.66]);
  painter.draw(pool, translation(0, 0.41, 0), [0.28, 0.5, 0.6]);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.useProgram(program);
  gl.uniformMatrix4fv(u.projection, false, projection);
  gl.uniformMatrix4fv(u.view, false, view);
  gl.uniform1f(u.size, canvas.height * 0.05);
  drops.draw();
  gl.depthMask(true);
  gl.disable(gl.BLEND);
});
