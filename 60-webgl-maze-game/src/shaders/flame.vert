#version 300 es
#include common
layout(location = 0) in vec2 corner;   // from -1 to 1
layout(location = 1) in vec4 flame;    // where it burns, and its size
uniform vec3 right;
out vec2 spot;
out float seed;

void main() {
  spot = corner;
  seed = flame.x * 7.0 + flame.z * 3.0;
  vec3 place = flame.xyz + (right * corner.x * 0.55 + vec3(0.0, corner.y + 0.75, 0.0)) * flame.w;
  gl_Position = matrix * vec4(place, 1.0);
}
