#version 300 es
#include common
in vec2 spot;
in float seed;
out vec4 color;

void main() {
  float up = spot.y * 0.5 + 0.5;
  float wild = noise(vec2(spot.x * 2.4 + seed, spot.y * 1.8 - time * 4.2 + seed)) - 0.5;
  float x = spot.x + wild * up * 1.5;
  float wide = 0.62 * pow(1.0 - up, 0.7) * smoothstep(0.0, 0.2, up);
  float fire = smoothstep(wide, wide * 0.15, abs(x));
  float heat = fire * (1.15 - up);
  vec3 total = vec3(2.6, 0.75, 0.12) * fire + vec3(2.4, 2.0, 0.9) * smoothstep(0.45, 0.95, heat);
  float halo = exp(-dot(spot, spot) * 5.0) * 0.12;
  color = vec4(total + vec3(1.0, 0.4, 0.1) * halo, fire * 0.6);
}
