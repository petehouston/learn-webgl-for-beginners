import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
out vec4 color;

float curve(int number, float x) {
  if (number == 3) return fract(x);
  if (number == 4) return clamp(x, 0.0, 1.0);
  if (number == 5) return abs(x - 1.0);
  if (number == 0) return step(1.0, x);
  if (number == 1) return smoothstep(0.0, 2.0, x);
  return mix(0.2, 0.8, x);
}

void main() {
  vec2 grid = gl_FragCoord.xy / size * vec2(3.0, 2.0);
  int number = int(grid.x) + 3 * int(grid.y);
  vec2 p = fract(grid);
  float x = p.x * 3.0 - 0.5;
  float y = p.y * 2.0 - 0.5;

  vec3 c = vec3(0.09, 0.11, 0.18);
  if (abs(x) < 0.012 || abs(y) < 0.012) c = vec3(0.45, 0.5, 0.62);
  if (abs(y - 1.0) < 0.006 || abs(x - 1.0) < 0.006) c = vec3(0.2, 0.24, 0.35);

  float height = curve(number, x);
  float slope = (curve(number, x + 0.01) - height) / 0.01;
  float far = abs(y - height) / sqrt(1.0 + slope * slope);
  c = mix(c, vec3(1.0, 0.7, 0.25), 1.0 - smoothstep(0.02, 0.035, far));

  if (p.x < 0.006 || p.y < 0.008) c = vec3(0.0);
  color = vec4(c, 1.0);
}`);
