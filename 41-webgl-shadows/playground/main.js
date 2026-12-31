import { fitCanvas } from '/lib/canvas.js';
import { createFramebuffer, drawInto } from '/lib/framebuffer.js';
import { startLoop } from '/lib/loop.js';
import {
  multiply, rotationX, rotationY, rotationZ, scaling, translation
} from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { orthographic, perspective } from '/lib/projection.js';
import { box, cylinder, plane, sphere, torus } from '/lib/shapes.js';
import { normalize, scale } from '/lib/vec3.js';
import { lookAt } from '/lib/view.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 11, target: [0, 0.7, 0], pitch: 0.5, yaw: 0.5
});

const shadowMap = createFramebuffer(gl, 2048, 2048, { colors: 0, depth: 'texture' });
gl.bindTexture(gl.TEXTURE_2D, shadowMap.depth);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

const onlyDepth = createMaterial(gl, 'void main() {}');

const lit = createMaterial(gl, `
precision highp sampler2DShadow;
uniform vec3 tint;
uniform vec3 toLight;
uniform mat4 lightMatrix;
uniform sampler2DShadow shadowMap;

// 1.0 is in the light, 0.0 is in the shadow
float shadow(vec3 n) {
  vec4 seen = lightMatrix * vec4(place + n * 0.02, 1.0);
  vec3 p = seen.xyz / seen.w * 0.5 + 0.5;
  if (any(greaterThan(abs(p - 0.5), vec3(0.5)))) return 1.0;     // outside of the map
  float sum = 0.0;
  float pixel = 1.0 / float(textureSize(shadowMap, 0).x);
  for (int y = -1; y <= 1; y += 1) {
    for (int x = -1; x <= 1; x += 1) {
      sum += texture(shadowMap, vec3(p.xy + vec2(x, y) * pixel, p.z - 0.0006));
    }
  }
  return sum / 9.0;
}

void main() {
  vec3 n = normalize(facing);
  float sun = max(dot(n, toLight), 0.0);
  if (sun > 0.0) sun *= shadow(n);
  vec3 sky = mix(vec3(0.16, 0.12, 0.09), vec3(0.24, 0.3, 0.42), n.y * 0.5 + 0.5);
  color = vec4(toScreen(toLinear(tint) * (sky + sun * vec3(1.1, 0.95, 0.75))), 1.0);
}`);

const parts = {
  ground: createMesh(gl, plane(60, 60)), sand: createMesh(gl, cylinder(1.7, 1.7, 0.06, 48)),
  rim: createMesh(gl, torus(1.7, 0.12, 64, 14)), cube: createMesh(gl, box(1, 1, 1)),
  ball: createMesh(gl, sphere(0.5)), pole: createMesh(gl, cylinder(0.07, 0.07, 1, 14)),
  cone: createMesh(gl, cylinder(1, 0, 1, 24)), ring: createMesh(gl, torus(0.28, 0.1, 40, 16))
};
const red = [0.92, 0.36, 0.32];
const blue = [0.32, 0.56, 0.85];
const yellow = [0.98, 0.78, 0.3];

function drawScene(material, time) {
  const put = (mesh, tint, ...steps) =>
    material.draw(parts[mesh], multiply(...steps), { tint });

  put('ground', [0.62, 0.75, 0.48], translation(0, 0, 0));
  put('sand', [0.95, 0.86, 0.66], translation(-2.3, 0.03, 1.4));
  put('rim', [0.75, 0.52, 0.36], translation(-2.3, 0.08, 1.4));
  put('cone', [0.93, 0.55, 0.3], translation(-2.7, 0.35, 1.1), scaling(0.4, 0.6, 0.4));
  put('ball', blue, translation(-1.6, 0.3, 1.8), scaling(0.5));

  // The swing
  const frame = translation(1.9, 0, -1.2);
  for (const x of [-1.2, 1.2]) {
    for (const tilt of [-0.25, 0.25]) {
      const foot = translation(x, 1.15, tilt * 2.2);
      put('pole', red, frame, foot, rotationX(-tilt), scaling(1, 2.4, 1));
    }
  }
  put('pole', red, frame, translation(0, 2.3, 0), rotationZ(Math.PI / 2), scaling(1, 2.5, 1));
  const angle = Math.sin(time * 2.4) * 0.7;
  const swing = multiply(frame, translation(0, 2.3, 0), rotationX(angle));
  for (const x of [-0.35, 0.35]) {
    put('pole', [0.4, 0.4, 0.45], swing, translation(x, -0.85, 0), scaling(0.35, 1.7, 0.35));
  }
  put('cube', yellow, swing, translation(0, -1.7, 0), scaling(0.9, 0.08, 0.35));

  // A slide
  const tower = translation(-1.9, 0, -2.1);
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) {
    put('pole', blue, tower, translation(x, 0.9, z), scaling(1, 1.8, 1));
  }
  put('cube', yellow, tower, translation(0, 1.1, 0), scaling(1.05, 0.08, 1.05));
  const top = multiply(tower, translation(0, 2.1, 0), rotationY(Math.PI / 4));
  put('cone', red, top, scaling(1, 0.65, 1));
  const slide = multiply(tower, translation(1.35, 0.6, 0), rotationZ(-0.6));
  put('cube', yellow, slide, scaling(2, 0.06, 0.7));

  // Two trees and a jumping ball
  for (const [x, z, size] of [[4.2, 1.6, 1], [-4.6, -0.6, 1.25]]) {
    put('pole', [0.5, 0.36, 0.28], translation(x, 0.6 * size, z), scaling(2, 1.2 * size, 2));
    put('ball', [0.35, 0.6, 0.35], translation(x, 1.75 * size, z), scaling(1.9 * size));
  }
  const jump = Math.abs(Math.sin(time * 3)) * 1.1;
  put('ball', red, translation(1.2, 0.35 + jump, 1.9), scaling(0.7));
  put('ring', yellow, translation(2.6, 0.1, 2.3));
}

gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  const a = time * 0.35 + 0.6;
  const toLight = normalize([Math.cos(a), 0.75, Math.sin(a) * 0.8]);

  // 1. From the light, into the shadow map
  drawInto(gl, shadowMap);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const area = 15;
  const lens = orthographic(area, 1, 1, 30);
  const view = lookAt(scale(toLight, 15), [0, 0, 0]);
  onlyDepth.use({ projection: lens, view });
  drawScene(onlyDepth, time);

  // 2. From the camera, onto the canvas
  fitCanvas(gl);
  const aspect = drawInto(gl, null);
  gl.clearColor(0.72, 0.85, 0.94, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const camera = {
    projection: perspective(40, aspect, 0.1, 100), view: orbit.update(delta), eye: orbit.eye
  };
  lit.use(camera, { toLight, lightMatrix: multiply(lens, view), shadowMap: shadowMap.depth });
  drawScene(lit, time);
});
