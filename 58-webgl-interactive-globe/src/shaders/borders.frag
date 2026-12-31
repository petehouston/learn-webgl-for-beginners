#version 300 es
precision highp float;
uniform float strength;
out vec4 color;

void main() {
  color = vec4(1.0, 0.95, 0.8, 1.0) * strength * 0.5;
}
