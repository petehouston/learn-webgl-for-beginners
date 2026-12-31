#version 300 es
layout(location = 0) in vec2 corner;
out vec2 spot;

void main() {
  spot = corner;
  gl_Position = vec4(corner, 1.0, 1.0);   // as far away as possible
}
