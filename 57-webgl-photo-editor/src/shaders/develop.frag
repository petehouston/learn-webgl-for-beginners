#version 300 es
precision highp float;
uniform sampler2D photo;
uniform sampler2D soft;            // the same photo, small and blurred
uniform sampler2D mask;            // what the brushes have painted
uniform sampler2D curve;
uniform mat3 toPhoto;
uniform vec2 size;                 // of the finished picture, in pixels
uniform float split;               // left of this, you see the original
uniform float exposure, contrast, highlights, shadows;
uniform float warmth, tint, saturation;
uniform float clarity, sharpness, fade, vignette, grain;
uniform vec3 lookShadows, lookLights;
uniform float gray;
in vec2 uv;
out vec4 color;

const vec3 EYE = vec3(0.2126, 0.7152, 0.0722);
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toScreen(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

float random(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 spot = (toPhoto * vec3(uv, 1.0)).xy;
  vec3 original = texture(photo, spot).rgb;
  if (uv.x < split) {
    color = vec4(original, 1.0);
    return;
  }
  vec3 painted = texture(mask, spot).rgb;
  float lightBrush = painted.r * 2.0 - 1.0;
  float colorBrush = painted.g * 2.0 - 1.0;
  vec3 around = texture(soft, spot).rgb;

  // Sharpness: strengthen the difference to the neighbors
  vec2 px = 1.0 / vec2(textureSize(photo, 0));
  vec3 near = texture(photo, spot + vec2(px.x, 0.0)).rgb;
  near += texture(photo, spot - vec2(px.x, 0.0)).rgb;
  near += texture(photo, spot + vec2(0.0, px.y)).rgb;
  near += texture(photo, spot - vec2(0.0, px.y)).rgb;
  near /= 4.0;
  vec3 c = clamp(original + (original - near) * sharpness * 2.5, 0.0, 1.0);
  c = toLinear(mix(c, around, painted.b));

  // Light, as a camera would do it: each step doubles it
  float place = pow(dot(toLinear(around), EYE), 1.0 / 2.2);
  float dark = 1.0 - smoothstep(0.0, 0.6, place);
  float bright = smoothstep(0.4, 1.0, place);
  float stops = exposure * 2.0 + lightBrush * 1.5 + shadows * dark * 1.8 + highlights * bright * 1.4;
  c *= exp2(stops);
  c *= vec3(1.0 + warmth * 0.3, 1.0 - tint * 0.2, 1.0 - warmth * 0.35);

  // Clarity: strengthen the difference to the wider surroundings
  float local = dot(c, EYE) / max(dot(toLinear(around), EYE) * exp2(stops), 0.002);
  c *= clamp(pow(max(local, 0.05), clarity * 0.8), 0.4, 2.0);

  // From here on with the values of the screen
  c = clamp(toScreen(c), 0.0, 1.0);
  vec3 s = c * c * (3.0 - 2.0 * c);
  c = contrast > 0.0 ? mix(c, s, contrast) : mix(c, vec3(0.5), -contrast * 0.6);
  c = vec3(texture(curve, vec2(c.r, 0.5)).r, texture(curve, vec2(c.g, 0.5)).r,
    texture(curve, vec2(c.b, 0.5)).r);

  // Color: pale colors get more of it than strong ones
  float brightness = dot(c, EYE);
  float strong = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float more = saturation > 0.0 ? saturation * (1.3 - strong) : saturation;
  float amount = max(0.0, 1.0 + more) * max(0.0, 1.0 + colorBrush);
  c = mix(vec3(brightness), c, amount * (1.0 - gray));
  vec3 toning = mix(lookShadows, lookLights, smoothstep(0.1, 0.9, brightness)) - 0.5;
  c += toning * (0.35 + brightness * (1.0 - brightness) * 1.6);

  // The finish
  c = mix(c, c * 0.78 + 0.13, fade);
  vec2 corner = (uv - 0.5) * size / min(size.x, size.y);
  c *= 1.0 - vignette * 0.75 * smoothstep(0.3, 0.95, length(corner));
  c += (random(floor(uv * size)) - 0.5) * grain * 0.22;
  color = vec4(clamp(c, 0.0, 1.0), 1.0);
}
