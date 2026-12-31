#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 info;     // size, chosen (0 or 1), number of the city
uniform mat4 matrix;
uniform vec3 eye;
uniform float ratio;
uniform float close;
uniform float hovered;
out float chosen;

void main() {
  chosen = max(info.y, info.z == hovered ? 1.0 : 0.0);
  gl_Position = matrix * vec4(place * 1.003, 1.0);
  bool behind = dot(place, eye) < 1.0;
  float size = (3.0 + info.x * 5.0) * mix(0.75, 1.7, close) + chosen * 7.0;
  gl_PointSize = behind ? 0.0 : size * ratio;
  if (behind) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
