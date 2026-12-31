#version 300 es
#include common
layout(location = 0) in vec2 corner;
uniform mat4 matrix;
out vec3 place;
out vec4 screen;

void main() {
  place = vec3(eye.x + corner.x * 45000.0, 0.0, eye.z + corner.y * 45000.0);
  screen = matrix * vec4(place, 1.0);
  gl_Position = screen;
}
