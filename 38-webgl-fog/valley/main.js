import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { grid } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 17, target: [0, 1.4, 0], pitch: 0.24, far: 40
});

function height(x, z) {
  let y = 0;
  let size = 2.6;
  let step = 0.16;
  for (let i = 0; i < 6; i += 1) {
    const wave = Math.sin(x * step + i * 1.7 + Math.sin(z * step * 1.3 + i) * 1.4)
      * Math.cos(z * step * 1.1 - i * 0.9 + Math.sin(x * step * 0.8) * 1.2);
    y += (1 - Math.abs(wave)) * size;
    size *= 0.44;
    step *= 2.05;
  }
  return y - 1.6;
}

const land = createMesh(gl, grid(260, 260, (u, v) => {
  const x = (u - 0.5) * 60;
  const z = (0.5 - v) * 60;
  const e = 0.12;
  const normal = normalize([
    height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)
  ]);
  return { position: [x, height(x, z), z], normal };
}));

const material = createMaterial(gl, `
uniform vec3 toSun;
uniform float density;
uniform float level;

// All the fog between the eye and this point. It gets thinner with the height
float heightFog(vec3 from, vec3 to) {
  float far = distance(from, to);
  float thin = 1.3;                                    // how quickly it gets thinner
  float a = exp(-max(from.y - level, -2.0) * thin);
  float b = exp(-max(to.y - level, -2.0) * thin);
  float rise = (to.y - from.y) * thin;
  float mean = abs(rise) < 0.001 ? a : (a - b) / rise;
  return 1.0 - exp(-density * far * mean);
}

void main() {
  vec3 n = normalize(facing);
  float steep = smoothstep(0.62, 0.8, n.y);
  vec3 paint = mix(vec3(0.17, 0.14, 0.13), vec3(0.1, 0.17, 0.07), steep);
  paint = mix(paint, vec3(0.75, 0.78, 0.85), smoothstep(2.7, 3.1, place.y) * steep);
  float sun = max(dot(n, toSun), 0.0);
  vec3 lit = paint * (vec3(0.2, 0.26, 0.4) * (n.y + 0.6) + sun * vec3(2.6, 1.9, 1.2));

  vec3 look = normalize(place - eye);
  float glow = pow(max(dot(look, toSun), 0.0), 4.0);
  vec3 fogColor = mix(vec3(0.5, 0.58, 0.72), vec3(1.0, 0.72, 0.42), glow);
  float amount = max(heightFog(eye, place), smoothstep(16.0, 36.0, distance(eye, place)));
  color = vec4(toScreen(mix(lit, fogColor, amount)), 1.0);
}`);

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.8, 0.79, 0.8, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  orbit.goal.yaw = 0.5 + time * 0.12;
  const view = orbit.update(delta);
  material.use({ projection: perspective(45, aspect, 0.1, 100), view, eye: orbit.eye });
  material.draw(land, translation(0, 0, 0), {
    toSun: normalize([-0.75, 0.32, -0.6]),
    density: 0.55,
    level: 0.1 + Math.sin(time * 0.6) * 0.45
  });
});
