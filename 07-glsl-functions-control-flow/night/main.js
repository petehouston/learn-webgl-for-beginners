import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

float disk(vec2 p, vec2 center, float radius) {
  return 1.0 - smoothstep(radius - 0.006, radius + 0.006, distance(p, center));
}

float hill(float x, float seed) {
  return 0.14 * sin(x * 1.7 + seed) + 0.05 * sin(x * 4.3 + seed * 2.0);
}

float random(vec2 cell) {
  return fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.55);
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;

  // The sky
  float up = smoothstep(-0.6, 0.7, p.y);
  vec3 c = mix(vec3(0.95, 0.55, 0.45), vec3(0.09, 0.08, 0.25), up);

  // One star per cell, but only in a few of the cells
  vec2 cell = floor(p * 14.0);
  vec2 inCell = fract(p * 14.0) - 0.5;
  float luck = random(cell);
  float twinkle = 0.6 + 0.4 * sin(time * 3.0 + luck * 40.0);
  float star = disk(inCell, vec2(luck - 0.93) * 4.0, 0.06) * twinkle;
  if (luck > 0.86 && p.y > 0.0) c += star;

  // The moon, with a bite taken out of it
  vec2 moon = vec2(0.9, 0.45);
  float light = disk(p, moon, 0.24) * (1.0 - disk(p, moon + vec2(0.11, 0.06), 0.22));
  c = mix(c, vec3(1.0, 0.95, 0.8), light);

  // Three rows of hills, from far to near
  for (int i = 0; i < 3; i++) {
    float row = float(i);
    float top = -0.25 - row * 0.22 + hill(p.x + time * 0.05 * (row + 1.0), row * 2.4);
    vec3 ground = mix(vec3(0.42, 0.25, 0.42), vec3(0.07, 0.06, 0.16), row / 2.0);
    c = mix(ground, c, smoothstep(top - 0.006, top + 0.006, p.y));
  }
  color = vec4(c, 1.0);
}`);
