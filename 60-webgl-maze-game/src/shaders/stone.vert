#version 300 es
#include common
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 direction;
layout(location = 2) in vec2 spot;
out vec3 place;
out vec3 normal;
out vec2 uv;

void main() {
  place = position;
  normal = direction;
  uv = spot;
  gl_Position = matrix * vec4(position, 1.0);
}
