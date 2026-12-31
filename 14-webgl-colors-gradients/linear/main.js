import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
out vec4 color;

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toScreen(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }

void main() {
  vec2 p = gl_FragCoord.xy / size;
  float t = clamp((p.x - 0.1) / 0.8, 0.0, 1.0);
  int row = 2 - int(p.y * 3.0);
  float y = fract(p.y * 3.0);

  vec3 a = vec3(1.0, 0.1, 0.1);
  vec3 b = vec3(0.1, 0.9, 0.2);
  if (row == 1) { a = vec3(0.1, 0.25, 1.0); b = vec3(1.0, 0.85, 0.1); }
  if (row == 2) { a = vec3(0.0); b = vec3(1.0); }

  vec3 direct = mix(a, b, t);
  vec3 light = toScreen(mix(toLinear(a), toLinear(b), t));
  color = vec4(y > 0.5 ? direct : light, 1.0);
  if (y < 0.06 || y > 0.94) color = vec4(0.08, 0.09, 0.13, 1.0);
}`);
