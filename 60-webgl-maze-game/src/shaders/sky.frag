#version 300 es
#include common
uniform mat4 view, projection;
in vec2 spot;
out vec4 color;

void main() {
  vec2 p = spot * 2.0 - 1.0;
  vec3 ray = vec3(p.x / projection[0][0], p.y / projection[1][1], -1.0);
  vec3 d = normalize(transpose(mat3(view)) * ray);
  float up = max(d.y, 0.0);
  vec3 total = mix(vec3(0.03, 0.045, 0.09), vec3(0.006, 0.01, 0.03), smoothstep(0.0, 0.7, up));

  vec2 cell = vec2(atan(d.x, d.z) * 40.0, d.y * 55.0);
  vec2 star = vec2(random(floor(cell)), random(floor(cell) + 71.0));
  float dot2 = length(fract(cell) - 0.2 - star * 0.6);
  total += step(0.86, random(floor(cell) + 13.0)) * smoothstep(0.09, 0.0, dot2) * star.x
    * (0.7 + 0.3 * sin(time * 2.0 + star.y * 40.0));

  float m = dot(d, moon);
  vec3 across = normalize(cross(moon, vec3(0.0, 1.0, 0.0)));
  vec2 face = vec2(dot(d, across), dot(d, cross(across, moon))) * 26.0;
  float disc = smoothstep(1.0, 0.94, length(face)) * step(0.0, m);
  float spots = noise(face * 2.2 + 4.0) * 0.6 + noise(face * 5.0) * 0.4;
  total = mix(total, vec3(1.35, 1.4, 1.5) * (0.62 + 0.5 * spots), disc);
  total += vec3(0.25, 0.35, 0.6) * (pow(max(m, 0.0), 180.0) * 0.5 + pow(max(m, 0.0), 12.0) * 0.09);

  vec2 q = d.xz / (up + 0.18) * 1.4 + time * 0.012;
  float cloud = noise(q) * 0.5 + noise(q * 2.3) * 0.3 + noise(q * 5.1) * 0.2;
  cloud = smoothstep(0.42, 0.85, cloud) * smoothstep(0.02, 0.3, up);
  total = mix(total, vec3(0.05, 0.065, 0.12) + vec3(0.3, 0.36, 0.5) * pow(max(m, 0.0), 14.0), cloud * 0.8);
  color = vec4(total, 1.0);
}
