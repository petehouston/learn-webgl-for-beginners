#version 300 es
#include common
uniform sampler2DArray stones;
in vec3 place;
in vec3 normal;
in vec2 uv;
out vec4 color;

void main() {
  bool ground = normal.y > 0.5 && place.y < 0.1;
  vec4 stone = texture(stones, vec3(uv, ground ? 1.0 : 0.0));
  vec2 bump = (stone.rg - 0.5) * 2.2;

  // Along the surface: one direction is level, the other one goes up (or north on the ground)
  vec3 side = normal.y > 0.5 ? vec3(1.0, 0.0, 0.0) : abs(normal.zyx);
  vec3 up = normal.y > 0.5 ? vec3(0.0, 0.0, -1.0) : vec3(0.0, 1.0, 0.0);
  vec3 n = normalize(normal + side * bump.x - up * bump.y);

  vec3 base = mix(vec3(0.1, 0.1, 0.105), vec3(0.3, 0.285, 0.265), stone.b) * (0.12 + stone.b * 1.15);
  // Moss likes the gaps and the lower end of the walls
  float moss = noise(place.xz * 1.7 + place.y * 1.3) * 0.7 + noise(place.zx * 6.0 + place.y * 5.0) * 0.3;
  moss = smoothstep(0.5, 0.72, moss + (0.35 - stone.a) * 0.6 + (ground ? 0.04 : 0.12 - place.y * 0.07));
  base = mix(base, vec3(0.05, 0.095, 0.025) * (0.5 + stone.b), moss);
  // Puddles in the lower stones
  float wet = ground ? smoothstep(0.55, 0.7, noise(place.xz * 0.55 + 7.0)) * (1.0 - moss) : 0.0;
  n = normalize(mix(n, normal, wet * 0.8));
  vec3 total = lit(place, n, base * (1.0 - wet * 0.45), 0.04 + stone.a * 0.1 + wet * 1.1);
  color = vec4(addFog(total, place), 1.0);
}
