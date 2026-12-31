#version 300 es
#include common
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 direction;
layout(location = 2) in vec4 paint;    // color, and how much it glows by itself
uniform mat4 model;
out vec3 place;
out vec3 normal;
out vec4 base;

void main() {
  vec4 p = model * vec4(position, 1.0);
  place = p.xyz;
  normal = mat3(model) * direction;
  base = paint;
  gl_Position = matrix * p;
}
