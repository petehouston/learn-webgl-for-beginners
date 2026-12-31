import { createProgram } from '/lib/program.js';

for (const canvas of document.querySelectorAll('canvas')) {
  const gl = canvas.getContext('webgl2');
  const program = createProgram(gl, `#version 300 es
  void main() {
    vec2 corner = vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0;
    gl_Position = vec4(corner, 0.0, 1.0);
  }`, `#version 300 es
  precision highp float;
  uniform vec2 size;
  out vec4 color;
  void main() {
    vec2 p = (gl_FragCoord.xy * 2.0 - size) / size.x;
    float far = length(p);
    float rays = step(0.0, sin(atan(p.y, p.x) * 16.0));
    vec3 c = mix(vec3(0.98, 0.9, 0.75), vec3(0.95, 0.6, 0.35), rays);
    if (far < 0.5) c = vec3(0.85, 0.3, 0.3);
    if (far < 0.4) c = vec3(1.0);
    if (far < 0.4 && abs(p.x + p.y) < 0.06) c = vec3(0.2, 0.25, 0.4);
    color = vec4(c, 1.0);
  }`);
  gl.useProgram(program);
  gl.uniform2f(gl.getUniformLocation(program, 'size'), canvas.width, canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const { width, height, clientWidth, clientHeight } = canvas;
  console.log(`drawing ${width} x ${height}, page ${clientWidth} x ${clientHeight}`);
}
