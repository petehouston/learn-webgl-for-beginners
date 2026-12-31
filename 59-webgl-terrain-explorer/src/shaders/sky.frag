#version 300 es
#include common
uniform mat4 view, projection;
in vec2 spot;
out vec4 color;

vec3 random(vec3 p) {
  p = fract(p * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

void main() {
  vec3 ray = vec3(spot.x / projection[0][0], spot.y / projection[1][1], -1.0);
  vec3 d = normalize(transpose(mat3(view)) * ray);
  vec3 total = skyColor(d);
  float night = smoothstep(0.02, -0.15, sun.y);

  // Stars and the moon
  vec3 cell = floor(d * 90.0);
  vec3 r = random(cell);
  float star = length(cross(d, normalize(cell + 0.25 + r * 0.5))) * 90.0;
  total += step(0.96, r.x) * smoothstep(0.12, 0.0, star) * night * r.y * 0.9;
  float moon = dot(d, normalize(vec3(-0.45, 0.42, -0.6)));
  total += night * (smoothstep(0.99955, 0.9997, moon) * vec3(1.0, 0.97, 0.88)
    + pow(max(moon, 0.0), 900.0) * 0.12);

  // The sun
  float near = max(dot(d, sun), 0.0);
  total += lampColor * (1.0 - night) * (smoothstep(0.99985, 0.99992, near) * 14.0
    + pow(near, 1800.0) * 0.8 + pow(near, 60.0) * 0.05);

  // Clouds on a flat layer, 2.6 kilometers up
  if (d.y > 0.01 && eye.y < 2600.0) {
    vec2 p = eye.xz + d.xz / d.y * (2600.0 - eye.y);
    float cloud = cloudAt(p) * smoothstep(0.01, 0.16, d.y);
    float thick = cloudAt(p + lamp.xz * 700.0);
    vec3 lit = lampColor * (0.42 - thick * 0.22) + skyColor(vec3(0.0, 1.0, 0.0)) * 0.9;
    lit += lampColor * pow(near, 12.0) * 0.4 * (1.0 - cloud) * (1.0 - night);
    total = mix(total, lit, cloud * 0.92);
  }
  color = vec4(toScreen(total), 1.0);
}
