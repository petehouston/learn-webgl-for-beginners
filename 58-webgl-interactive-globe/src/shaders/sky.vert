#version 300 es
layout(location = 0) in vec2 corner;
uniform mat4 view, projection;
out vec3 way;                      // the direction in which this pixel looks

void main() {
  vec2 lens = (corner + projection[2].xy) / vec2(projection[0].x, projection[1].y);
  way = transpose(mat3(view)) * vec3(lens, -1.0);
  gl_Position = vec4(corner, 0.0, 1.0);
}
