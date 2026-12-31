#version 300 es
layout(location = 0) in vec2 uv;   // longitude and latitude, from 0 to 1
uniform mat4 matrix;
uniform float radius;
out vec2 spot;
out vec3 place;

const float PI = 3.14159265;

void main() {
  float lon = (uv.x - 0.5) * 2.0 * PI;
  float lat = (0.5 - uv.y) * PI;
  place = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  spot = uv;
  gl_Position = matrix * vec4(place * radius, 1.0);
}
