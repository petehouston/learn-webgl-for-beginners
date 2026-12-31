import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

const int LIMIT = 200;

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;
  float zoom = pow(0.5, 4.0 - 4.0 * cos(time * 0.8));
  vec2 start = p * 1.25 * zoom + vec2(-0.7453, 0.1127);

  vec2 z = vec2(0.0);
  int steps = 0;
  for (; steps < LIMIT; steps++) {
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + start;
    if (dot(z, z) > 16.0) break;
  }

  if (steps == LIMIT) {
    color = vec4(0.03, 0.03, 0.08, 1.0);
    return;
  }
  float t = float(steps) + 1.0 - log2(log2(dot(z, z)) * 0.5);
  color = vec4(0.5 + 0.5 * cos(0.35 * t + vec3(3.4, 4.0, 4.9)), 1.0);
}`);
