precision highp float;
precision highp sampler2DArray;
uniform mat4 matrix;
uniform vec3 eye;
uniform vec3 lamp, lampColor;  // the lantern in our hand
uniform vec4 lights[8];        // keys and ghosts: where, and how strong
uniform vec3 lightColors[8];
uniform vec3 moon;
uniform float time, world;     // world: how large the maze is, in meters
uniform sampler2D lightMap;
const float WALL = 3.4;

float random(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x),
    mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}

// How much light of a small lamp arrives here, and how much of it shines back to us
vec3 shine(vec3 at, vec3 color, vec3 place, vec3 n, vec3 toEye, vec3 base, float gloss) {
  vec3 way = at - place;
  float far = length(way);
  way /= far;
  float weak = 1.0 / (1.0 + far * far);
  float glint = pow(max(dot(n, normalize(way + toEye)), 0.0), 36.0) * gloss;
  return color * weak * (base * max(dot(n, way), 0.0) + glint);
}

vec3 lit(vec3 place, vec3 n, vec3 base, float gloss) {
  vec3 toEye = normalize(eye - place);
  vec3 total = shine(lamp, lampColor, place, n, toEye, base, gloss);
  for (int i = 0; i < 8; i += 1) {
    if (lights[i].w > 0.0) {
      total += shine(lights[i].xyz, lightColors[i] * lights[i].w, place, n, toEye, base, gloss);
    }
  }

  // The torches. From the light map, we also learn where their light comes from
  vec2 uv = place.xz / world;
  vec4 map = texture(lightMap, uv);
  float px = 0.7 / world;
  vec2 slope = vec2(texture(lightMap, uv + vec2(px, 0)).r - texture(lightMap, uv - vec2(px, 0)).r,
    texture(lightMap, uv + vec2(0, px)).r - texture(lightMap, uv - vec2(0, px)).r);
  vec3 way = normalize(vec3(slope.x * 4.0, 0.35, slope.y * 4.0));
  float torch = map.r * map.r * 3.0 * exp(-pow(abs(place.y - 1.9) * 0.55, 2.0));
  torch *= 0.9 + 0.1 * sin(time * 9.0 + place.x) * sin(time * 13.0 + place.z);
  total += vec3(1.0, 0.46, 0.15) * torch * 1.35 * base * (0.35 + 0.65 * max(dot(n, way), 0.0));

  // The moon only reaches what isn't in the shadow of a wall
  float free = smoothstep(map.a - 0.04, map.a + 0.04, place.y / WALL + 0.02);
  total += vec3(0.32, 0.46, 0.85) * base * free * max(dot(n, moon), 0.0) * 0.55;
  total += vec3(0.045, 0.06, 0.11) * base * (0.7 + 0.3 * n.y);
  return total;
}

vec3 addFog(vec3 color, vec3 place) {
  float far = distance(eye, place);
  float low = noise(place.xz * 0.5 + time * 0.12) * exp(-max(place.y, 0.0) * 1.5);
  float thick = 1.0 - exp(-far * (0.028 + 0.05 * low));
  float glow = texture(lightMap, place.xz / world).r;
  return mix(color, vec3(0.018, 0.028, 0.055) + vec3(0.12, 0.05, 0.015) * glow * glow, thick);
}
