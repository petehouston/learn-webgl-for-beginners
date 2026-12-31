#version 300 es
layout(location = 0) in vec2 angles;   // longitude and latitude, from -1 to 1
uniform mat4 matrix;
const float PI = 3.14159265;

void main() {
  float lon = angles.x * PI;
  float lat = angles.y * PI / 2.0;
  vec3 place = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  gl_Position = matrix * vec4(place * 1.001, 1.0);
}
