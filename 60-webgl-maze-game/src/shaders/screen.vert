#version 300 es
layout(location = 0) in vec2 corner;
out vec2 spot;

void main() {
  spot = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 1.0, 1.0);
}
