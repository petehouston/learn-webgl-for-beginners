import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;   // the middle is 0, 0
  float a = time;
  mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
  p = turn * p;

  bool inside = abs(p.x) < 0.5 && abs(p.y) < 0.5;
  vec3 sky = vec3(0.1, 0.12, 0.2);
  color = vec4(inside ? vec3(p + 0.5, 0.8) : sky, 1.0);
}`);
