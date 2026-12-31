const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertexSource = `#version 300 es
in vec2 position;        // in pixels, from the top left
in vec3 tint;
uniform vec2 size;       // of the canvas
out vec3 mixed;
void main() {
  vec2 part = position / size;        // 0 to 1
  vec2 clip = part * 2.0 - 1.0;       // -1 to 1
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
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

const bars = [35, 62, 48, 90, 74, 100, 82];
bars.forEach((value, i) => {
  const height = value * 3;
  rectangle(75 + i * 95, 380 - height, 80, height, [0.25 + i * 0.1, 0.55, 0.95 - i * 0.08]);
});
rectangle(50, 380, 700, 4, [0.85, 0.87, 0.92]);

function attribute(name, size, numbers) {
  const place = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
}
attribute('position', 2, positions);
attribute('tint', 3, colors);

gl.uniform2f(gl.getUniformLocation(program, 'size'), canvas.width, canvas.height);
gl.clearColor(0.1, 0.12, 0.18, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawArrays(gl.TRIANGLES, 0, positions.length / 2);
