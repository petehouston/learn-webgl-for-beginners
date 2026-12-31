import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = random(cell);
  float b = random(cell + vec2(1.0, 0.0));
  float c = random(cell + vec2(0.0, 1.0));
  float d = random(cell + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Five layers, each twice as fine and half as strong
float clouds(vec2 p) {
  float sum = 0.0;
  float strength = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += noise(p) * strength;
    p = p * 2.03 + 17.0;
    strength *= 0.5;
  }
  return sum;
}

void main() {
  vec2 p = gl_FragCoord.xy / size.y;
  if (p.x < 0.59) {
    color = vec4(vec3(noise(p * 8.0)), 1.0);
  } else if (p.x < 1.185) {
    color = vec4(vec3(clouds(p * 8.0)), 1.0);
  } else {
    vec2 q = p * vec2(3.0, 5.0) + vec2(time * 0.25, 0.0);
    float cover = clouds(q + clouds(q * 1.5 + time * 0.1));
    float light = clouds(q + vec2(0.12, 0.2) + clouds(q * 1.5 + time * 0.1));
    vec3 sky = mix(vec3(0.6, 0.8, 0.95), vec3(0.2, 0.45, 0.8), p.y);
    vec3 white = vec3(0.98) - max(light - cover, -0.1) * 1.4;
    color = vec4(mix(sky, white, smoothstep(0.42, 0.68, cover)), 1.0);
  }
}`);
