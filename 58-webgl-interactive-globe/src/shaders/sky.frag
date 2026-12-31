#version 300 es
precision highp float;
uniform vec3 eye, sun;
in vec3 way;
out vec4 color;

vec3 random(vec3 p) {
  p = fract(p * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

// A star in some of the cells of a large grid
float stars(vec3 d, float cells) {
  vec3 cell = floor(d * cells);
  vec3 r = random(cell);
  vec3 middle = (cell + 0.25 + r * 0.5) / cells;
  float far = length(cross(d, normalize(middle))) * cells;
  return step(0.965, r.x) * smoothstep(0.13, 0.0, far) * (0.3 + 0.7 * r.y * r.y);
}

void main() {
  vec3 d = normalize(way);
  vec3 total = vec3(0.004, 0.006, 0.014);
  total += (stars(d, 60.0) + stars(d.zxy, 110.0) * 0.5) * vec3(0.9, 0.95, 1.0);

  // The air around the Earth. How close does this line of sight get to it?
  float along = max(dot(-eye, d), 0.0);
  vec3 closest = eye + d * along;
  float away = max(length(closest) - 1.0, 0.0);
  float high = dot(normalize(closest), sun);
  float air = exp(-away * 26.0) * 0.8 + exp(-away * 7.0) * 0.16;
  vec3 blue = mix(vec3(0.9, 0.35, 0.15), vec3(0.2, 0.5, 1.0), smoothstep(-0.12, 0.2, high));
  total += blue * air * smoothstep(-0.35, 0.45, high);
  color = vec4(pow(total, vec3(1.0 / 2.2)), 1.0);
}
