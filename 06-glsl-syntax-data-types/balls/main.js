import { play } from '/lib/playground.js';

play(document.querySelector('#canvas'), `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

struct Ball {
  vec2 center;
  float radius;
  vec3 tint;
};

const int COUNT = 4;
const Ball balls[COUNT] = Ball[](
  Ball(vec2(-1.1, 0.0), 0.4, vec3(0.95, 0.35, 0.35)),
  Ball(vec2(-0.3, 0.0), 0.25, vec3(1.0, 0.8, 0.3)),
  Ball(vec2(0.45, 0.0), 0.33, vec3(0.35, 0.8, 0.55)),
  Ball(vec2(1.2, 0.0), 0.2, vec3(0.4, 0.6, 1.0))
);

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.y;
  vec3 c = vec3(0.1, 0.12, 0.2);

  for (int i = 0; i < COUNT; i++) {
    Ball ball = balls[i];
    ball.center.y += abs(sin(time * 2.0 + float(i))) - 0.6;
    if (distance(p, ball.center) < ball.radius) c = ball.tint;
  }
  color = vec4(c, 1.0);
}`);
