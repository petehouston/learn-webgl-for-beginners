#version 300 es
#include common
uniform float glow;
in vec3 place;
in vec3 normal;
in vec4 base;
out vec4 color;

void main() {
  vec3 total = lit(place, normalize(normal), base.rgb, 0.7) + base.rgb * base.a * glow;
  color = vec4(addFog(total, place), 1.0);
}
