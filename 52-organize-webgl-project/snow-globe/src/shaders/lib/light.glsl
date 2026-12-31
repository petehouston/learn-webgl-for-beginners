const vec3 SUN = normalize(vec3(-0.5, 0.9, 0.7));

vec3 toScreen(vec3 light) {
  return pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2));
}

float sunlight(vec3 n) {
  return 0.35 + 0.75 * max(dot(n, SUN), 0.0);
}

float shine(vec3 n, vec3 look, float power) {
  return pow(max(dot(n, normalize(SUN + look)), 0.0), power);
}
