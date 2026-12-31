#version 300 es
#include common
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 direction;
uniform mat4 model;
uniform float seed;
out vec3 place;
out vec3 normal;
out vec3 body;

void main() {
  vec3 p = position;
  float low = 1.0 - smoothstep(0.0, 1.3, p.y);     // only the cloth at the bottom moves
  p.x += sin(p.y * 5.0 + time * 3.1 + seed) * 0.12 * low;
  p.z += cos(p.y * 4.0 + time * 2.6 + seed) * 0.12 * low;
  p.y += sin(atan(p.x, p.z) * 5.0 + time * 2.0) * 0.1 * low;
  vec4 q = model * vec4(p, 1.0);
  place = q.xyz;
  normal = mat3(model) * direction;
  body = position;
  gl_Position = matrix * q;
}
