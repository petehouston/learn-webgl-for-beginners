#version 300 es
precision highp float;
uniform vec3 tint;
uniform float grown;                   // how much of the line is there already
uniform float plane;                   // where is the plane? -1: there is none
uniform float time;
uniform float parts;
in float along;
in float side;
out vec4 color;

void main() {
  if (along > grown) discard;
  float soft = smoothstep(1.0, 0.4, abs(side));
  float dash = smoothstep(0.42, 0.5, abs(fract(along * parts - time * 0.6) - 0.5) * 2.0);
  float glow = 0.55 + 0.45 * dash;
  if (plane >= 0.0) glow += 1.6 * smoothstep(0.12, 0.0, plane - along) * step(along, plane);
  float a = soft * min(glow, 1.0);
  color = vec4(tint * soft * glow, a);
}
