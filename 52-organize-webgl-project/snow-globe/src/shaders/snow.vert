#version 300 es
layout(location = 0) in vec4 seed;
uniform mat4 camera;
uniform mat4 view;
uniform float time;
uniform float storm;
out float light;

void main() {
  float angle = seed.x * 6.2832 + time * (0.3 + seed.w) * (0.4 + storm);
  float height = fract(seed.y - time * (0.05 + seed.z * 0.06)) * 1.38 - 0.42;
  float wide = sqrt(max(0.0, 0.92 - height * height));
  float r = sqrt(seed.w) * wide;
  vec4 p = view * vec4(cos(angle) * r, height, sin(angle) * r, 1.0);
  gl_Position = camera * p;
  gl_PointSize = (14.0 + seed.z * 18.0) / -p.z;
  light = 0.7 + 0.3 * seed.x;
}
