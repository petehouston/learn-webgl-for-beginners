#version 300 es
precision highp float;
in float light;
out vec4 color;

void main() {
  float d = length(gl_PointCoord - 0.5);
  color = vec4(light) * smoothstep(0.5, 0.25, d);
}
