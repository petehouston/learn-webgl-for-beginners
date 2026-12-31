#version 300 es
precision highp float;
#include "lib/light.glsl"
in vec3 place;
in vec3 facing;
uniform vec3 eye;
out vec4 color;

void main() {
  vec3 n = normalize(facing);
  vec3 look = normalize(eye - place);
  float rim = pow(1.0 - abs(dot(n, look)), 3.0);
  float glint = shine(n, look, 180.0) + shine(n, look, 24.0) * 0.12;
  float a = 0.05 + rim * 0.6;
  color = vec4(vec3(0.75, 0.88, 1.0) * a + glint, a);
}
