#version 300 es
precision highp float;
uniform sampler2D image;
uniform vec2 pixel;
uniform float low;             // only what's brighter than this
in vec2 spot;
out vec4 color;

void main() {
  vec3 total = texture(image, spot).rgb * 4.0;
  for (int i = 0; i < 4; i += 1) {
    vec2 way = vec2(i & 1, i >> 1) * 2.0 - 1.0;
    total += texture(image, spot + way * pixel).rgb * 2.0;
    total += texture(image, spot + vec2(way.x, 0.0) * step(0.0, way.y) * pixel * 2.0
      + vec2(0.0, way.x) * step(way.y, 0.0) * pixel * 2.0).rgb;
  }
  color = vec4(max(total / 16.0 - low, 0.0), 1.0);
}
