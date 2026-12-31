const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertexSource = `#version 300 es
in vec2 position;
in vec3 tint;
out vec3 mixed;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  mixed = tint;
}`;
const fragmentSource = `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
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

const positions = [];
const colors = [];

// Two triangles make a rectangle
function rectangle(x, y, width, height, tint) {
  const right = x + width;
  const top = y + height;
  positions.push(x, y, right, y, x, top, x, top, right, y, right, top);
  for (let i = 0; i < 6; i += 1) colors.push(...tint);
}

for (let row = 0; row < 20; row += 1) {
  for (let column = 0; column < 20; column += 1) {
    const x = -1 + column * 0.1;
    const y = -1 + row * 0.1;
    const light = (row + column) % 2 ? 0.2 : 0.14;
    rectangle(x, y, 0.1, 0.1, [light + x * 0.05, light + y * 0.05, light + 0.12]);
  }
}
rectangle(-1, -0.006, 2, 0.012, [0.95, 0.4, 0.35]);
rectangle(-0.0035, -1, 0.007, 2, [0.4, 0.85, 0.5]);
rectangle(0.5, 0.5, 0.1, 0.1, [1, 0.8, 0.3]);
rectangle(-0.9, -0.9, 0.1, 0.1, [0.4, 0.7, 1]);

function attribute(name, size, numbers) {
  const place = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
}
attribute('position', 2, positions);
attribute('tint', 3, colors);

gl.drawArrays(gl.TRIANGLES, 0, positions.length / 2);
