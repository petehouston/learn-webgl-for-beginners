import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

void main() {
  vec2 p = gl_FragCoord.xy / size;
  float blue = 0.5 + 0.5 * sin(time);
  color = vec4(p.x, p.y, blue, 1.0);
}`);
