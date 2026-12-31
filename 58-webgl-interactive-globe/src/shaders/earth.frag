#version 300 es
precision highp float;
uniform sampler2D day, night, height, water, clouds;
uniform vec3 eye, sun;
uniform float lights, shade, drift;
in vec2 spot;
in vec3 place;
out vec4 color;

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toScreen(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }

void main() {
  vec3 up = normalize(place);
  vec3 toEye = normalize(eye - place);
  float high = dot(up, sun);                       // how high does the sun stand here?

  // Mountains: compare the height with the neighbors in the east and in the north
  vec2 px = 1.0 / vec2(textureSize(height, 0));
  float slopeEast = texture(height, spot + vec2(px.x, 0.0)).r
    - texture(height, spot - vec2(px.x, 0.0)).r;
  float slopeNorth = texture(height, spot - vec2(0.0, px.y)).r
    - texture(height, spot + vec2(0.0, px.y)).r;
  vec3 east = normalize(vec3(up.z, 0.0, -up.x));
  vec3 north = cross(up, east);
  float wide = max(0.15, length(up.xz));           // to the poles, the pixels get narrow
  vec3 n = normalize(up - (east * slopeEast / wide + north * slopeNorth) * 5.0);

  // The day
  vec3 ground = toLinear(texture(day, spot).rgb);
  float cloud = texture(clouds, spot + vec2(drift, 0.0) + sun.xy * 0.0015).r * shade;
  float light = max(dot(n, sun), 0.0) * smoothstep(-0.05, 0.15, high);
  vec3 glow = mix(vec3(1.0, 0.42, 0.16), vec3(1.0), smoothstep(0.0, 0.3, high));
  vec3 total = ground * (0.012 + light * 2.1 * glow * (1.0 - cloud * 0.55));

  // The sun shines on the water, but not on the land
  float sea = texture(water, spot).r;
  vec3 halfway = normalize(sun + toEye);
  float facing = max(dot(up, halfway), 0.0);
  float shine = pow(facing, 260.0) * 0.22 + pow(facing, 30.0) * 0.05;
  total += shine * sea * glow * smoothstep(0.0, 0.2, high) * (1.0 - cloud);

  // The night with its cities
  float city = pow(texture(night, spot).r, 1.4) * lights;
  total += vec3(1.0, 0.66, 0.3) * city * 1.7 * smoothstep(0.08, -0.12, high);

  // Air: the flatter the view, the more of it
  float rim = pow(1.0 - max(dot(up, toEye), 0.0), 3.0);
  total += vec3(0.16, 0.42, 1.0) * rim * 0.9 * smoothstep(-0.15, 0.35, high);
  color = vec4(toScreen(min(total, 1.0)), 1.0);
}
