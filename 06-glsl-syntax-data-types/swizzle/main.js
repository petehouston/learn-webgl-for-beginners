import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
out vec4 color;

void main() {
  vec2 grid = gl_FragCoord.xy / size * vec2(3.0, 2.0);
  int number = int(grid.x) + 3 * int(grid.y);
  vec2 p = fract(grid);

  vec3 c = vec3(p.x, p.y, 0.4);
  if (number == 1) c = c.bgr;
  if (number == 2) c = c.rrr;
  if (number == 3) c = c * 0.4;
  if (number == 4) c = 1.0 - c;
  if (number == 5) c = c * vec3(1.0, 0.3, 2.0);
  color = vec4(c, 1.0);
}`);
