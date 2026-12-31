#version 300 es
layout(location = 0) in vec3 place;
layout(location = 1) in vec3 next;
layout(location = 2) in vec2 info;     // side (-1 or 1), and the way from 0 to 1
uniform mat4 matrix;
uniform vec2 screen;                   // size of the canvas in pixels
uniform float width;
out float along;
out float side;

void main() {
  vec4 a = matrix * vec4(place, 1.0);
  vec4 b = matrix * vec4(next, 1.0);
  vec2 way = normalize((b.xy / b.w - a.xy / a.w) * screen + 1e-5);
  a.xy += vec2(-way.y, way.x) * info.x * width / screen * a.w;
  gl_Position = a;
  side = info.x;
  along = info.y;
}
