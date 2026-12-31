#version 300 es
#include common
layout(location = 0) in vec4 corner;   // a point of the tree, and how dark it is
layout(location = 1) in vec4 tree;     // where it stands, and how tall it is
uniform mat4 matrix;
uniform float range;
out vec3 place;
out vec3 normal;
out float dark;
out float tint;

void main() {
  float far = distance(eye, tree.xyz);
  // Small ones at the far end, and none in front of our nose
  float size = tree.w * smoothstep(range, range * 0.75, far) * smoothstep(3.0, 9.0, far);
  float turn = tree.x * 3.7 + tree.z;
  mat2 around = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  vec3 p = corner.xyz;
  p.xz = around * p.xz;
  p.xz += p.y * p.y * 0.05 * vec2(sin(time * 1.3 + tree.x * 0.02), cos(time * 1.1 + tree.z * 0.02));
  place = tree.xyz + p * size;
  normal = normalize(vec3(p.x, 0.12, p.z));
  dark = corner.w;
  tint = fract(turn * 0.37);
  gl_Position = matrix * vec4(place, 1.0);
}
