precision highp float;
precision highp sampler2D;
uniform vec3 eye;
uniform vec3 sun;              // the direction to the sun, also when it's below the horizon
uniform vec3 lamp, lampColor;  // what gives light at the moment: the sun or the moon
uniform float time;
uniform sampler2D heights;     // one number for each point, in meters
uniform sampler2D noise;       // rg: slope, b: fine noise, a: soft noise
const float WORLD = 10240.0;

float heightAt(vec2 place) {
  vec2 p = clamp((place / WORLD + 0.5) * 1024.0, 0.0, 1022.99);
  ivec2 i = ivec2(p);
  vec2 f = fract(p);
  float a = texelFetch(heights, i, 0).r;
  float b = texelFetch(heights, i + ivec2(1, 0), 0).r;
  float c = texelFetch(heights, i + ivec2(0, 1), 0).r;
  float d = texelFetch(heights, i + ivec2(1, 1), 0).r;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float cloudAt(vec2 p) {
  p = p / 30000.0 + vec2(time * 0.0007, 0.0);
  float n = textureLod(noise, p, 0.0).a * 0.55 + textureLod(noise, p * 2.7 + 0.3, 0.0).a * 0.28
    + textureLod(noise, p * 7.1, 0.0).a * 0.17;
  return smoothstep(0.52, 0.74, n);
}

// The color of the sky in this direction, without sun and stars
vec3 skyColor(vec3 d) {
  float day = smoothstep(-0.15, 0.22, sun.y);
  vec3 top = mix(vec3(0.006, 0.013, 0.036), vec3(0.09, 0.24, 0.62), day);
  vec3 low = mix(vec3(0.02, 0.04, 0.085), vec3(0.5, 0.68, 0.92), day);
  float up = max(d.y, 0.0);
  vec3 color = mix(low, top, 1.0 - exp(-up * 3.6));
  // Morning and evening: orange, most of it near the sun
  float red = exp(-abs(sun.y + 0.02) * 7.0) * exp(-up * 5.0);
  float near = pow(max(dot(d, sun) * 0.5 + 0.5, 0.0), 4.0);
  return mix(color, vec3(1.15, 0.42, 0.14), red * (0.18 + 0.75 * near));
}

// The farther away, the more air is in between
vec3 addAir(vec3 color, vec3 place) {
  vec3 way = place - eye;
  float far = length(way);
  float thin = exp(-max(min(eye.y, place.y), 0.0) / 900.0);
  float air = 1.0 - exp(-far * 0.00006 * (0.35 + thin));
  vec3 d = way / far;
  return mix(color, skyColor(normalize(vec3(d.x, max(d.y, 0.02), d.z))), air);
}

// From light to the screen. Very bright colors get softer instead of just white
vec3 toScreen(vec3 c) {
  c *= 0.82;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
