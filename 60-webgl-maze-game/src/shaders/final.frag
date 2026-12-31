#version 300 es
precision highp float;
uniform sampler2D image, glow1, glow2, glow3;
uniform float time, hurt, flash, fade, cold;
in vec2 spot;
out vec4 color;

void main() {
  vec2 middle = spot - 0.5;
  // A hit shakes the colors apart
  vec2 shift = middle * (0.03 * hurt + 0.012 * cold);
  vec3 c = vec3(texture(image, spot + shift).r, texture(image, spot).g, texture(image, spot - shift).b);
  c += texture(glow1, spot).rgb * 0.3 + texture(glow2, spot).rgb * 0.35 + texture(glow3, spot).rgb * 0.45;
  c += vec3(1.0, 0.8, 0.5) * flash * 0.7;
  c *= 1.1;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));

  float edge = smoothstep(0.35, 0.85, length(middle * vec2(1.0, 0.9)));
  c *= 1.0 - edge * 0.75;
  c = mix(c, vec3(0.35, 0.6, 0.85), edge * cold * 0.5);
  c = mix(c, vec3(0.75, 0.05, 0.03), hurt * (0.15 + edge * 0.7));
  float grain = fract(sin(dot(spot * 731.0 + fract(time), vec2(12.9898, 78.233))) * 43758.5453);
  c += (grain - 0.5) * 0.025;
  color = vec4(c * fade, 1.0);
}
