#version 300 es
precision highp float;
uniform sampler2D clouds;
uniform vec3 sun;
uniform float strength, drift;
in vec2 spot;
in vec3 place;
out vec4 color;

void main() {
  float high = dot(normalize(place), sun);
  float thick = smoothstep(0.08, 0.9, texture(clouds, spot + vec2(drift, 0.0)).r) * 0.92 * strength;
  vec3 light = mix(vec3(1.0, 0.55, 0.3), vec3(1.0), smoothstep(0.0, 0.3, high));
  light *= 0.02 + 0.98 * smoothstep(-0.12, 0.35, high);
  color = vec4(pow(light, vec3(1.0 / 2.2)), 1.0) * thick;
}
