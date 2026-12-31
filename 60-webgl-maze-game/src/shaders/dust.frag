#version 300 es
#include common
in float bright;
out vec4 color;

void main() {
  float soft = smoothstep(0.5, 0.1, distance(gl_PointCoord, vec2(0.5)));
  color = vec4(lampColor * soft * bright * 0.05, 0.0);
}
