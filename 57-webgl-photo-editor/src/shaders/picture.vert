#version 300 es
// A rectangle: x, y, width and height in the picture, from -1 to 1
uniform vec4 area;
out vec2 uv;

void main() {
  uv = vec2(gl_VertexID % 2, gl_VertexID / 2);
  gl_Position = vec4(area.xy + uv * area.zw, 0.0, 1.0);
}
