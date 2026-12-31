import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationY, rotationZ, scaling, translation } from '/lib/mat4.js';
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
const orbit = createOrbit(canvas, { distance: 6.2, target: [0, 1.2, 0], pitch: 0.22 });

const count = 14000;
const start = [];
for (let i = 0; i < count; i += 1) start.push(0, -10, 0, 0, 0, 0, i / count);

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

  // A soft swirling wind made of a few waves
  vec3 wind(vec3 p) {
    return vec3(
      sin(p.y * 3.1 - time * 4.0 + p.z * 2.0) + sin(p.y * 6.3 - time * 7.0) * 0.5,
      0.0,
      cos(p.y * 2.7 - time * 3.6 + p.x * 2.3) + cos(p.y * 5.9 - time * 6.3) * 0.5);
  }

  void main() {
    float id = float(gl_VertexID);
    bool spark = gl_VertexID % 60 == 0;
    newAge = age + delta * (spark ? 0.45 : 0.85 + fract(id * 0.37) * 0.5);
    if (newAge > 1.0) {
      newAge = 0.0;
      float a = random(id) * 6.2832;
      float r = sqrt(random(id + 0.5)) * 0.55;
      newPlace = vec3(cos(a) * r, 0.25 + random(id + 0.2) * 0.1, sin(a) * r);
      newSpeed = vec3(0.0, spark ? 2.6 : 1.4 + random(id + 0.7) * 0.9, 0.0);
      return;
    }
    vec3 inward = vec3(-place.x, 0.0, -place.z) * (spark ? 0.0 : 3.2);
    newSpeed = speed + (wind(place) * (spark ? 3.0 : 1.6) + inward) * delta;
    newSpeed.y += (spark ? -0.4 : 1.3) * delta;
    newPlace = place + newSpeed * delta;
  }`
});

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 speed;
layout(location = 2) in float age;
uniform mat4 projection;
uniform mat4 view;
uniform float size;
out float life;
out float spark;
void main() {
  gl_Position = projection * view * vec4(place, 1.0);
  spark = gl_VertexID % 60 == 0 ? 1.0 : 0.0;
  float grow = smoothstep(0.0, 0.15, age) * (1.0 - age * 0.75);
  gl_PointSize = size / gl_Position.w * (spark > 0.5 ? 0.14 : 5.5 * grow);
  life = age;
}`, `#version 300 es
precision highp float;
in float life;
in float spark;
out vec4 color;
void main() {
  float inside = max(1.0 - length(gl_PointCoord * 2.0 - 1.0), 0.0);
  vec3 hot = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.26, 0.05), smoothstep(0.0, 0.5, life));
  hot = mix(hot, vec3(0.35, 0.03, 0.02), smoothstep(0.4, 1.0, life));
  float strength = inside * inside * (1.0 - life) * 0.11;
  if (spark > 0.5) strength = step(0.2, inside) * (1.0 - life);
  color = vec4(hot * strength, 0.0);                          // alpha 0: only add light
}`);
const u = getUniforms(gl, program);

const ground = createMesh(gl, plane(40, 40));
const basin = createMesh(gl, lathe([[0, 0], [1.1, 0], [1.25, 0.3], [0.9, 0.3],
  [0.8, 0.1], [0, 0.1]], 9));
const log = createMesh(gl, cylinder(0.13, 0.11, 1.9, 9));

startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  drops.update({ delta: Math.min(delta, 0.03), time });

  orbit.goal.yaw = time * 0.15;
  const projection = perspective(42, aspect, 0.1, 100);
  const view = orbit.update(delta);
  const glow = 0.85 + Math.sin(time * 11) * 0.06 + Math.sin(time * 27) * 0.05;
  painter.begin(projection, view, [0.04, 0.05, 0.1]);
  painter.draw(ground, translation(0, 0, 0), [0.17 * glow, 0.11 * glow, 0.1]);
  painter.draw(basin, translation(0, 0, 0), [0.32 * glow, 0.24 * glow, 0.22]);
  for (let i = 0; i < 5; i += 1) {
    const lean = multiply(rotationY(i * 1.257), translation(0.42, 0.5, 0), rotationZ(0.75));
    painter.draw(log, multiply(lean, scaling(1, 0.75, 1)), [0.42 * glow, 0.22 * glow, 0.13]);
  }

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
