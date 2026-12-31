import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 1) in float height;
out float level;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  level = height;
}`, `#version 300 es
precision highp float;
in float level;
out vec4 color;
void main() {
  float band = floor(level * 10.0) / 9.0;
  vec3 low = vec3(0.12, 0.3, 0.5);
  vec3 high = vec3(1.0, 0.85, 0.5);
  color = vec4(mix(low, high, band), 1.0);

  float line = abs(fract(level * 10.0 + 0.5) - 0.5) / fwidth(level * 10.0);
  if (line < 0.8) color.rgb *= 0.6;
}`);

function attribute(location, size, numbers) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
}

// A mountain: every triangle has one corner at a peak
attribute(0, 2, [
  -0.95, -0.8, -0.1, -0.8, -0.35, 0.8,
  -0.1, -0.8, 0.5, -0.8, -0.35, 0.8,
  0.5, -0.8, 0.45, 0.35, -0.35, 0.8,
  0.5, -0.8, 0.95, -0.8, 0.45, 0.35
]);
attribute(1, 1, [0, 0, 1, 0, 0, 1, 0, 0.7, 1, 0, 0, 0.7]);

gl.clearColor(0.8, 0.9, 0.95, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 12);
