#version 300 es
precision highp float;
#include "lib/light.glsl"
in vec3 place;
in vec3 facing;
uniform vec3 tint;
uniform float snowy;
out vec4 color;

void main() {
  vec3 n = normalize(facing);
  float snow = snowy * smoothstep(0.25, 0.5, n.y);
  vec3 paint = mix(tint, vec3(0.85, 0.9, 1.0), snow);
  color = vec4(toScreen(paint * sunlight(n)), 1.0);
}
