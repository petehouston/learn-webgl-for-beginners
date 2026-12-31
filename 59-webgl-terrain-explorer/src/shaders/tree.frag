#version 300 es
#include common
uniform sampler2D light;
in vec3 place;
in vec3 normal;
in float dark;
in float tint;
out vec4 color;

void main() {
  vec2 open = texture(light, place.xz / WORLD + 0.5).rg;
  float shade = open.r * (1.0 - 0.6 * cloudAt(place.xz + lamp.xz / max(lamp.y, 0.1) * 2600.0));
  vec3 green = mix(vec3(0.018, 0.05, 0.018), vec3(0.05, 0.085, 0.022), tint);
  float facing = max(dot(normalize(normal), lamp) * 0.7 + 0.3, 0.0);
  vec3 sky = skyColor(vec3(0.0, 1.0, 0.0)) * 0.8;
  vec3 total = green * dark * (lampColor * facing * shade + sky * open.g * 1.3);
  color = vec4(toScreen(addAir(total, place)), 1.0);
}
