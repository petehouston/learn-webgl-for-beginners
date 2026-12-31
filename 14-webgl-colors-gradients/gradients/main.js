import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
out vec4 color;

void main() {
  vec2 grid = gl_FragCoord.xy / size * vec2(3.0, 2.0);
  int number = int(grid.x) + 3 * int(grid.y);
  vec2 p = fract(grid);
  vec2 q = (p - 0.5) * vec2(size.x / 3.0, size.y / 2.0) / (size.y / 2.0);

  vec3 a = vec3(0.98, 0.45, 0.35);
  vec3 b = vec3(0.2, 0.3, 0.75);
  vec3 c = vec3(1.0, 0.85, 0.5);

  float t = 0.0;
  if (number == 3) t = p.x;                                         // linear
  if (number == 4) t = dot(q, normalize(vec2(1.0, 1.0))) + 0.5;     // any angle
  if (number == 5) t = length(q) * 1.6;                             // radial
  if (number == 0) t = atan(q.y, q.x) / 6.2832 + 0.5;               // around the middle
  if (number == 1) t = smoothstep(0.35, 0.65, p.x);                 // a narrow transition
  if (number == 2) t = p.y;                                         // three colors
  t = clamp(t, 0.0, 1.0);

  vec3 result = mix(a, b, t);
  if (number == 2) {
    result = mix(a, c, smoothstep(0.0, 0.5, t));
    result = mix(result, b, smoothstep(0.5, 1.0, t));
  }
  color = vec4(result, 1.0);
}`);
