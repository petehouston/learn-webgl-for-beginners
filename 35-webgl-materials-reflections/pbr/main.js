import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { sphere } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, { distance: 10.5, yaw: 0, pitch: 0.1 });

const material = createMaterial(gl, `
uniform vec3 toLight;
uniform vec3 tint;
uniform float roughness;
uniform float metalness;
const float PI = 3.14159265;

// A made-up world for the reflections: ground, horizon, sky and a window
vec3 surroundings(vec3 d, float blur) {
  vec3 ground = vec3(0.16, 0.11, 0.08);
  vec3 sky = mix(vec3(0.95, 0.85, 0.75), vec3(0.25, 0.45, 0.8), smoothstep(0.0, 0.8, d.y));
  float soft = 0.02 + blur * 0.9;
  vec3 light = mix(ground, sky, smoothstep(-soft, soft, d.y));
  vec2 pane = abs(vec2(atan(d.x, d.z) + 0.7, d.y - 0.45)) - vec2(0.35, 0.22);
  float window = smoothstep(soft, -soft, max(pane.x, pane.y));
  return light + window * 3.0 / (1.0 + blur * 8.0);
}

void main() {
  vec3 n = normalize(facing);
  vec3 toEye = normalize(eye - place);
  vec3 halfway = normalize(toLight + toEye);
  float nl = max(dot(n, toLight), 0.0);
  float ne = max(dot(n, toEye), 0.001);
  float nh = max(dot(n, halfway), 0.0);
  float eh = max(dot(toEye, halfway), 0.0);

  vec3 paint = toLinear(tint);
  vec3 body = paint * (1.0 - metalness);              // metal has no diffuse part
  vec3 straight = mix(vec3(0.04), paint, metalness);  // and a colored reflection

  // The highlight of the sun
  float a = roughness * roughness;
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float spread = a2 / (PI * d * d);                   // how many tiny mirrors fit?
  float k = (roughness + 1.0) * (roughness + 1.0) / 8.0;
  float hidden = 1.0 / (4.0 * (nl * (1.0 - k) + k) * (ne * (1.0 - k) + k));
  vec3 f = straight + (1.0 - straight) * pow(1.0 - eh, 5.0);
  vec3 total = (body / PI + spread * hidden * f) * nl * 3.0;

  // The light from all around
  vec3 mirror = reflect(-toEye, n);
  vec3 most = max(vec3(1.0 - roughness), straight);
  vec3 edge = straight + (most - straight) * pow(1.0 - ne, 5.0);
  total += body * surroundings(n, 1.0) + edge * surroundings(mirror, roughness);

  color = vec4(toScreen(total / (total + 0.9) * 1.45), 1.0);
}`);
const ball = createMesh(gl, sphere(0.62, 64, 40));

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.8, 0.8, 0.82, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = Math.sin(time * 0.6) * 0.3;
  const view = orbit.update(delta);
  material.use({ projection: perspective(30, aspect, 0.1, 100), view, eye: orbit.eye });
  material.set({ toLight: normalize([0.6, 0.9, 0.7]) });
  [[0.98, 0.72, 0.32], [0.98, 0.72, 0.32], [0.75, 0.15, 0.2]].forEach((tint, row) => {
    for (let i = 0; i < 6; i += 1) {
      material.draw(ball, translation((i - 2.5) * 1.45, (1 - row) * 1.45, 0), {
        tint, metalness: row === 0 ? 1 : 0, roughness: 0.05 + i * 0.18
      });
    }
  });
});
