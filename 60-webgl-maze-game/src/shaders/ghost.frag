#version 300 es
#include common
uniform vec3 tint;
uniform float strength;
in vec3 place;
in vec3 normal;
in vec3 body;
out vec4 color;

void main() {
  vec3 toEye = normalize(eye - place);
  vec3 n = normalize(gl_FrontFacing ? normal : -normal);
  float rim = pow(1.0 - max(dot(n, toEye), 0.0), 2.0);
  float smoke = noise(vec2(atan(body.x, body.z) * 2.5, body.y * 3.0 - time * 0.9));
  float fade = smoothstep(0.0, 0.7, body.y);
  float alpha = (0.22 + rim * 0.75) * (0.45 + smoke * 0.75) * fade;

  // Two eyes and a mouth in the dark under the hood
  vec2 face = vec2(abs(body.x), body.y - 1.56);
  float front = step(0.0, body.z);
  float hood = smoothstep(0.24, 0.12, length(vec2(body.x, (body.y - 1.5) * 0.75))) * front;
  float eyes = smoothstep(0.045, 0.02, length((face - vec2(0.075, 0.0)) * vec2(1.0, 0.75))) * front;
  float mouth = smoothstep(0.055, 0.03, length((vec2(body.x, body.y - 1.4)) * vec2(1.0, 0.6))) * front;
  vec3 total = tint * alpha * 1.15 * (1.0 - hood * 0.9);
  alpha = max(alpha, hood * 0.85);
  total += (vec3(1.0) + tint) * eyes * 2.6 + tint * mouth * 0.5;
  float near = exp(-distance(eye, place) * 0.035);
  color = vec4(total * near, alpha * near) * strength;
}
