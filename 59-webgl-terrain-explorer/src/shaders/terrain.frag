#version 300 es
#include common
uniform sampler2D info;        // rg: direction of the ground, b: water, a: forest
uniform sampler2D light;       // r: is the sun visible? g: how open is the place?
uniform float mirrored, tiles;
in vec3 place;
in float level;
out vec4 color;

void main() {
  if (mirrored > 0.5 && place.y < -0.5) discard;
  vec2 uv = place.xz / WORLD + 0.5;
  vec4 about = texture(info, uv + 0.5 / 1024.0);
  vec2 open = texture(light, uv).rg;
  vec3 n = vec3(about.r * 2.0 - 1.004, 0.0, about.g * 2.0 - 1.004);
  n.y = sqrt(max(1.0 - n.x * n.x - n.z * n.z, 0.05));
  float steep = 1.0 - n.y;
  float far = distance(place, eye);

  // Noise in three sizes. The finest one disappears in the distance
  vec4 big = texture(noise, place.xz / 1900.0);
  vec4 middle = texture(noise, place.xz / 260.0);
  vec4 fine = texture(noise, place.xz / 34.0);
  vec2 wall = vec2(place.x + place.z, place.y * 1.2);
  vec4 side = texture(noise, wall / 170.0) * 0.6 + texture(noise, wall.yx / 47.0) * 0.4;
  float grain = middle.b * 0.6 + fine.b * 0.4;
  float rocky = smoothstep(0.21, 0.33, steep + (middle.a - 0.5) * 0.3);
  float bumps = mix(0.25, 1.0, rocky);
  n = normalize(n + vec3(middle.r - 0.5, 0.0, middle.g - 0.5) * bumps * 0.7
    + vec3(fine.r - 0.5, 0.0, fine.g - 0.5) * bumps * 0.9 * exp(-far / 700.0));

  // What grows or lies here?
  float h = place.y + (big.a - 0.5) * 160.0;
  vec3 grass = mix(vec3(0.055, 0.115, 0.022), vec3(0.14, 0.155, 0.045),
    smoothstep(0.35, 0.65, big.b));
  grass = mix(grass, vec3(0.2, 0.17, 0.09), smoothstep(350.0, 750.0, h));
  vec3 ground = grass * (0.65 + grain * 0.7);
  ground = mix(ground, vec3(0.028, 0.055, 0.018) * (0.6 + middle.b * 0.8), about.a * 0.85);
  vec3 stone = mix(vec3(0.075, 0.068, 0.062), vec3(0.26, 0.24, 0.215),
    smoothstep(0.3, 0.7, side.b));
  ground = mix(ground, stone * (0.55 + grain * 0.9), rocky);
  float beach = smoothstep(9.0, 3.0, place.y + (middle.a - 0.5) * 8.0) * (1.0 - rocky);
  ground = mix(ground, vec3(0.5, 0.42, 0.28) * (0.8 + fine.b * 0.3), beach);
  float snow = smoothstep(640.0, 820.0, h + n.y * 60.0)
    * smoothstep(0.4, 0.25, steep + (side.b - 0.5) * 0.2);
  ground = mix(ground, vec3(0.82, 0.86, 0.92), snow);

  float facing = max(dot(n, lamp), 0.0);
  float shade = open.r * (1.0 - 0.6 * cloudAt(place.xz + lamp.xz / max(lamp.y, 0.1) * 2600.0));
  vec3 sky = skyColor(vec3(0.0, 1.0, 0.0)) * 0.5 + skyColor(vec3(lamp.x, 0.3, lamp.z)) * 0.22;
  vec3 total = ground * (lampColor * facing * shade + sky * open.g * (0.6 + 0.4 * n.y) * 1.5);

  // Rivers and lakes: flat water with a bit of the sky in it
  float wet = smoothstep(0.35, 0.6, about.b) * (1.0 - snow * 0.6);
  if (wet > 0.0) {
    vec2 wave = texture(noise, place.xz / 90.0 + time * 0.012).rg
      + texture(noise, place.zx / 47.0 - time * 0.017).rg - 1.0;
    vec3 up = normalize(vec3(wave.x * 0.12, 1.0, wave.y * 0.12));
    vec3 toEye = normalize(eye - place);
    vec3 back = reflect(-toEye, up);
    back.y = abs(back.y);
    float mirror = 0.04 + 0.96 * pow(1.0 - max(dot(up, toEye), 0.0), 5.0);
    float glint = pow(max(dot(back, lamp), 0.0), 350.0) * 12.0;
    vec3 water = vec3(0.012, 0.05, 0.06) * (sky * 3.0 + lampColor * 0.4);
    water = mix(water, skyColor(back), mirror) + lampColor * glint * shade;
    total = mix(total, water, wet);
  }
  // Below the sea, the light gets weaker
  total *= exp(vec3(0.12, 0.05, 0.04) * min(place.y, 0.0));
  total = addAir(total, place);

  if (tiles > 0.0) {
    vec2 cell = place.xz / (level / 32.0);
    vec2 line = abs(fract(cell - 0.5) - 0.5) / fwidth(cell);
    vec2 edge = abs(fract(cell / 32.0 - 0.5) - 0.5) / fwidth(cell / 32.0);
    vec3 tint = 0.5 + 0.5 * cos(log2(level) * 1.7 + vec3(0.0, 2.1, 4.2));
    float strong = max(1.0 - min(line.x, line.y), 0.0) * 0.45 + step(min(edge.x, edge.y), 1.2);
    total = mix(total, tint, tiles * min(strong + 0.22, 1.0));
  }
  color = vec4(toScreen(total), 1.0);
}
