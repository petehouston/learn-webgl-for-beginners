#version 300 es
#include common
uniform float pixels;
out float bright;

// No buffers at all: every speck of dust calculates its own place around us
void main() {
  float id = float(gl_VertexID);
  vec3 start = vec3(random(vec2(id, 1.0)), random(vec2(id, 2.0)), random(vec2(id, 3.0)));
  vec3 p = start * vec3(9.0, 3.4, 9.0);
  p += vec3(sin(time * 0.3 + id), -time * 0.05, cos(time * 0.23 + id * 1.7)) * 0.4;
  vec3 low = vec3(eye.x - 4.5, 0.0, eye.z - 4.5);
  p = low + mod(p - low, vec3(9.0, 3.4, 9.0));
  float far = distance(p, lamp);
  bright = exp(-far * 0.7) * smoothstep(0.25, 0.8, distance(p, eye));
  gl_Position = matrix * vec4(p, 1.0);
  gl_PointSize = pixels * 0.012 / gl_Position.w;
}
