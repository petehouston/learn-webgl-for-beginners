import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
out vec4 color;

float stripes(vec2 p) {
  return step(0.5, fract(p.x));
}
float checks(vec2 p) {
  vec2 cell = floor(p);
  return mod(cell.x + cell.y, 2.0);
}
float dots(vec2 p) {
  return step(length(fract(p) - 0.5), 0.3);
}
float bricks(vec2 p) {
  p *= vec2(0.6, 1.2);
  p.x += 0.5 * mod(floor(p.y), 2.0);          // every second row moves by half a brick
  vec2 q = fract(p);
  return step(0.04, q.x) * step(0.1, q.y);
}
float zigzag(vec2 p) {
  return step(0.5, fract(p.y + abs(fract(p.x) - 0.5)));
}
float weave(vec2 p) {
  p *= 1.4;
  vec2 cell = floor(p);
  vec2 q = fract(p);
  float along = mod(cell.x + cell.y, 2.0) > 0.5 ? q.x : q.y;
  return 0.35 + 0.65 * sin(along * 3.1416);
}

void main() {
  vec2 grid = gl_FragCoord.xy / size * vec2(3.0, 2.0);
  int number = int(grid.x) + 3 * int(grid.y);
  vec2 p = gl_FragCoord.xy / size.y * 14.0;

  float mask = stripes(p + p.y);
  vec3 a = vec3(0.13, 0.2, 0.36);
  vec3 b = vec3(0.95, 0.72, 0.4);
  if (number == 4) { mask = checks(p); b = vec3(0.92, 0.93, 0.95); }
  if (number == 5) { mask = dots(p); a = vec3(0.85, 0.35, 0.4); b = vec3(1.0, 0.92, 0.85); }
  if (number == 0) { mask = bricks(p); a = vec3(0.8); b = vec3(0.65, 0.3, 0.2); }
  if (number == 1) { mask = zigzag(p); a = vec3(0.1, 0.45, 0.45); b = vec3(0.95, 0.9, 0.75); }
  if (number == 2) { mask = weave(p); a = vec3(0.12, 0.1, 0.2); b = vec3(0.6, 0.65, 0.95); }

  color = vec4(mix(a, b, mask), 1.0);
  if (min(fract(grid).x, fract(grid).y) < 0.012) color.rgb = vec3(1.0);
}`);
