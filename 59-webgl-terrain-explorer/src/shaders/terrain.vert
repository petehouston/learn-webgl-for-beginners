#version 300 es
#include common
layout(location = 0) in vec2 corner;   // from 0 to 32
layout(location = 1) in vec3 tile;     // x, z and size of the tile in meters
uniform mat4 matrix;
uniform float reach;
out vec3 place;
out float level;

void main() {
  float cell = tile.z / 32.0;
  vec2 p = tile.xy + corner * cell;
  float far = distance(eye, vec3(p.x, heightAt(p), p.y));
  // At the far end of its range, a tile takes the shape of the next coarser one
  float morph = clamp(far / (tile.z * reach) * 2.0 - 3.0, 0.0, 1.0);
  p -= mod(corner, 2.0) * cell * morph;
  place = vec3(p.x, heightAt(p), p.y);
  level = tile.z;
  gl_Position = matrix * vec4(place, 1.0);
}
