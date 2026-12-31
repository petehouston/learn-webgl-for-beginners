import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

float circle(vec2 p, float r) { return length(p) - r; }
void paint(inout vec3 c, vec3 tint, float d) {
  c = mix(tint, c, smoothstep(-0.004, 0.004, d));
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;
  vec3 c = mix(vec3(0.16, 0.13, 0.35), vec3(0.05, 0.05, 0.16), p.y * 0.5 + 0.5);

  // Stars that fall down, one per cell
  for (int i = 0; i < 3; i++) {
    float speed = 0.5 + float(i) * 0.5;
    vec2 q = p * (9.0 - float(i) * 2.0) + vec2(float(i) * 3.3, time * speed * 4.0);
    vec2 cell = floor(q);
    float luck = fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.55);
    vec2 place = fract(q) - 0.5 - vec2(luck - 0.5, 0.0) * 0.6;
    paint(c, vec3(0.8, 0.8, 1.0), max(circle(place, 0.035), 0.6 - luck));
  }

  p += vec2(sin(time * 9.0) * 0.004, sin(time * 2.0) * 0.04);
  vec2 m = vec2(abs(p.x), p.y);               // the right half is a mirror of the left one

  vec2 stretch = vec2(2.2, 0.9 + 0.12 * sin(time * 31.0));
  float flame = circle((p + vec2(0.0, 0.62)) * stretch, 0.22);
  paint(c, vec3(1.0, 0.55, 0.2), flame);
  paint(c, vec3(1.0, 0.9, 0.5), flame + 0.09);

  float fin = max(circle(m - vec2(0.12, -0.42), 0.24), -(m.y + 0.52));
  paint(c, vec3(0.85, 0.3, 0.32), fin);
  float body = max(circle(m + vec2(0.55, 0.0), 0.8), -(p.y + 0.48));
  paint(c, vec3(0.93, 0.94, 0.98), body);
  paint(c, vec3(0.85, 0.3, 0.32), max(body, 0.33 - p.y));
  paint(c, vec3(0.75, 0.78, 0.88), max(body, abs(p.y + 0.36) - 0.02));
  float window = circle(p - vec2(0.0, 0.08), 0.12);
  paint(c, vec3(0.25, 0.65, 0.85), window);
  paint(c, vec3(0.45, 0.5, 0.65), abs(window) - 0.018);
  paint(c, vec3(0.75, 0.92, 1.0), circle(p - vec2(-0.04, 0.12), 0.03));
  color = vec4(c, 1.0);
}`);
