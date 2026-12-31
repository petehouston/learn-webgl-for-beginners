import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

vec3 hsv(float h, float s, float v) {
  vec3 k = abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0;
  return v * mix(vec3(1.0), clamp(k, 0.0, 1.0), s);
}
vec3 palette(float t, vec3 shift) {
  return 0.5 + 0.5 * cos(6.2832 * (t + shift));
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;
  float far = length(p);
  float turn = atan(p.y, p.x) / 6.2832 + time * 0.1;

  vec3 c = hsv(turn, 0.85, 1.0);
  if (far < 0.72) c = palette(turn, vec3(0.0, 0.1, 0.2));
  if (far < 0.52) c = palette(turn * 2.0, vec3(0.3, 0.2, 0.2));
  if (far < 0.32) c = palette(turn, vec3(0.8, 0.9, 0.3));

  float gap = min(min(abs(far - 0.72), abs(far - 0.52)), abs(far - 0.32));
  float mask = smoothstep(0.012, 0.02, gap) * smoothstep(0.92, 0.91, far);
  color = vec4(mix(vec3(0.08, 0.08, 0.13), c, mask), 1.0);
}`);
