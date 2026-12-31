const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertexSource = `#version 300 es
in vec2 position;
in vec3 corner;
out vec3 share;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  share = corner;
}`;

const fragmentSource = `#version 300 es
precision highp float;
in vec3 share;
out vec4 color;
void main() {
  vec3 steps = floor(share * 10.0) / 9.0;
  color = vec4(steps, 1.0);
}`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));
  }
  return shader;
}
const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
gl.linkProgram(program);
gl.useProgram(program);

function attribute(name, size, numbers) {
  const place = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
}
attribute('position', 2, [0, 0.9, -0.55, -0.85, 0.55, -0.85]);
attribute('corner', 3, [1, 0, 0, 0, 1, 0, 0, 0, 1]);

gl.clearColor(0.08, 0.09, 0.14, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawArrays(gl.TRIANGLES, 0, 3);
