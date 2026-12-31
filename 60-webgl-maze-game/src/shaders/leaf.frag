#version 300 es
#include common
in vec3 place;
in vec3 normal;
in float tone;
out vec4 color;

void main() {
  vec3 n = normalize(gl_FrontFacing ? normal : -normal);
  vec3 base = mix(vec3(0.03, 0.075, 0.018), vec3(0.13, 0.19, 0.04), tone);
  color = vec4(addFog(lit(place, n, base, 0.06), place), 1.0);
}
