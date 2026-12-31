#version 300 es
precision highp float;
uniform vec4 value;
uniform float strength;
in vec2 uv;
out vec4 color;

void main() {
  float d = length(uv - 0.5) * 2.0;
  color = vec4(value.rgb, strength * smoothstep(1.0, 0.25, d));
}
