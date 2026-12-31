import { multiply, rotationY, rotationZ, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { box, cylinder, plane, sphere } from '/lib/shapes.js';

// A small harbor at dusk. Lamps and windows are much brighter than 1
export function createHarbor(gl) {
  const material = createMaterial(gl, `
  uniform vec3 tint;
  uniform float glow;
  uniform float water;
  uniform float time;
  void main() {
    vec3 n = normalize(facing);
    if (water > 0.5) {
      n = normalize(vec3(sin(place.x * 3.0 + time * 1.4) * 0.09, 1.0,
        cos(place.z * 4.0 - time) * 0.12));
    }
    vec3 sky = mix(vec3(0.2, 0.13, 0.16), vec3(0.2, 0.24, 0.46), n.y * 0.5 + 0.5);
    float sun = max(dot(n, normalize(vec3(-0.8, 0.25, 0.45))), 0.0);
    vec3 total = tint * (sky + sun * vec3(1.15, 0.55, 0.3)) + tint * glow;
    vec3 look = normalize(place - eye);
    if (water > 0.5) {
      vec3 mirror = reflect(look, n);
      total += mix(vec3(0.7, 0.33, 0.24), vec3(0.08, 0.1, 0.26), mirror.y * 1.8) * 0.75;
    }
    float far = smoothstep(9.0, 34.0, distance(eye, place));
    total = mix(total, vec3(0.62, 0.3, 0.27), far);
    color = vec4(pow(total, vec3(1.0 / 2.2)), 1.0);
  }`);

  const sea = createMesh(gl, plane(80, 80));
  const pier = createMesh(gl, box(12, 0.5, 2.4));
  const house = createMesh(gl, box(1.7, 1.5, 1.5));
  const roof = createMesh(gl, cylinder(1.35, 0, 0.9, 4));
  const window = createMesh(gl, box(0.32, 0.42, 0.04));
  const tower = createMesh(gl, cylinder(0.55, 0.36, 3.4, 32));
  const lantern = createMesh(gl, cylinder(0.3, 0.3, 0.42, 24));
  const hat = createMesh(gl, cylinder(0.45, 0, 0.4, 24));
  const hull = createMesh(gl, sphere(0.6, 32, 16));
  const mast = createMesh(gl, cylinder(0.03, 0.03, 1.8, 8));
  const post = createMesh(gl, cylinder(0.04, 0.04, 1, 8));
  const bulb = createMesh(gl, sphere(0.11, 16, 10));
  const walls = [[0.75, 0.3, 0.25], [0.8, 0.68, 0.45], [0.3, 0.5, 0.6]];

  return function draw(projection, view, eye, time) {
    gl.clearColor(0.81, 0.58, 0.55, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    material.use({ projection, view, eye }, { time, glow: 0, water: 0 });
    material.draw(sea, translation(0, 0, 0), { tint: [0.05, 0.1, 0.16], water: 1 });
    material.draw(pier, translation(0, 0.1, -1.2), { tint: [0.4, 0.33, 0.33], water: 0 });

    walls.forEach((tint, i) => {
      const x = i * 2.15 - 1.2;
      material.draw(house, translation(x, 1.1, -1.3), { tint });
      const top = multiply(translation(x, 2.3, -1.3), rotationY(Math.PI / 4));
      material.draw(roof, top, { tint: [0.35, 0.2, 0.22] });
      for (const side of [-0.42, 0.42]) {
        const place = translation(x + side, 1.2, -0.53);
        material.draw(window, place, { tint: [1, 0.62, 0.22], glow: 3 });
      }
      material.set({ glow: 0 });
    });

    material.draw(tower, translation(-4, 2, -1.2), { tint: [0.85, 0.8, 0.76] });
    const blink = 2 + Math.max(0, Math.sin(time * 1.6)) * 12;
    material.draw(lantern, translation(-4, 3.9, -1.2), { tint: [1, 0.78, 0.4], glow: blink });
    material.draw(hat, translation(-4, 4.3, -1.2), { tint: [0.65, 0.18, 0.18], glow: 0 });

    const boats = [[2.2, 2.1, [0.75, 0.2, 0.2]], [-1.8, 2.8, [0.2, 0.42, 0.6]]];
    boats.forEach(([x, z, tint], i) => {
      const boat = multiply(translation(x, 0.12 + Math.sin(time * 1.3 + i) * 0.05, z),
        rotationY(0.4 - i), rotationZ(Math.sin(time + i * 2) * 0.06));
      const body = multiply(boat, [1.35, 0, 0, 0, 0, 0.55, 0, 0, 0, 0, 0.62, 0, 0, 0, 0, 1]);
      material.draw(hull, body, { tint });
      material.draw(mast, multiply(boat, translation(0, 1, 0)), { tint: [0.6, 0.5, 0.42] });
      const topOfMast = multiply(boat, translation(0, 1.95, 0));
      material.draw(bulb, topOfMast, { tint: [1, 0.85, 0.6], glow: 5 });
      material.set({ glow: 0 });
    });
    for (const x of [-2.6, 5.4]) {
      material.draw(post, translation(x, 0.85, -0.2), { tint: [0.2, 0.2, 0.25] });
      material.draw(bulb, translation(x, 1.42, -0.2), { tint: [1, 0.7, 0.35], glow: 8 });
      material.set({ glow: 0 });
    }
  };
}
