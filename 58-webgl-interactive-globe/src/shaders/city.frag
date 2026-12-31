#version 300 es
precision highp float;
uniform vec3 tint;
in float chosen;
out vec4 color;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float dotted = smoothstep(1.0, 0.75, d);
  float ring = smoothstep(1.0, 0.85, d) * (0.35 + smoothstep(0.55, 0.65, d));
  float middle = smoothstep(0.4, 0.3, d);
  vec3 c = mix(vec3(1.0, 0.93, 0.8), tint, chosen);
  float a = mix(dotted * 0.75, max(ring * 0.9, middle), chosen);
  color = vec4(c * a, a);
}
