#version 300 es
#include common
in vec2 spot;
out vec4 color;

void main() {
  vec2 place = spot * WORLD / 2.0;
  float height = heightAt(place) + 3.0;

  // Walk toward the sun. How close does the way get to a mountain?
  float open = 1.0;
  float far = 25.0;
  float slope = lamp.y / max(length(lamp.xz), 0.001);
  vec2 way = normalize(lamp.xz + 1e-5);
  for (int i = 0; i < 64; i += 1) {
    float ray = height + far * slope;
    if (ray > 1500.0) break;
    open = min(open, 0.5 + (ray - heightAt(place + way * far)) / far * 22.0);
    far *= 1.085;
    far += 6.0;
  }

  // Valleys get less light from the sky than peaks
  float walls = 0.0;
  for (int i = 0; i < 24; i += 1) {
    float angle = float(i) * 2.4;
    float d = 25.0 + float(i * i) * 0.9;
    walls += max(heightAt(place + vec2(cos(angle), sin(angle)) * d) - height, 0.0) / d;
  }
  color = vec4(clamp(open, 0.0, 1.0), exp(-walls / 24.0 * 2.2), 0.0, 1.0);
}
