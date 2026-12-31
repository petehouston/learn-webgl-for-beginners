#version 300 es
#include common
layout(location = 0) in vec3 corner;   // a point of the leaf. z is the way from the stem to the tip
layout(location = 1) in vec4 leaf;     // where it grows, and how large it is
layout(location = 2) in vec4 way;      // where it points, and its color
out vec3 place;
out vec3 normal;
out float tone;

void main() {
  vec3 forward = normalize(way.xyz);
  vec3 side = normalize(cross(forward, vec3(0.13, 0.9, 0.31)));
  vec3 up = cross(side, forward);
  // Leaves right in front of our eyes would cover everything, so they shrink
  float size = leaf.w * smoothstep(0.35, 1.0, distance(leaf.xyz, eye));
  vec3 p = (side * corner.x + up * corner.y + forward * corner.z) * size;
  p += side * sin(time * 1.7 + leaf.x * 3.0 + leaf.z * 2.0) * corner.z * corner.z * size * 0.22;
  place = leaf.xyz + p;
  normal = normalize(up + side * corner.x * 1.2);
  tone = way.w * (0.55 + corner.z * 0.45);
  gl_Position = matrix * vec4(place, 1.0);
}
