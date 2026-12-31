const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));
  }
  return shader;
}

function createProgram(rgb) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, `#version 300 es
    in vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }`));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    out vec4 color;
    void main() {
      color = vec4(${rgb}, 1.0);
    }`));
  gl.linkProgram(program);
  return program;
}

// The square
const squareProgram = createProgram('0.95, 0.4, 0.35');
const square = [-0.7, -0.5, -0.1, -0.5, -0.7, 0.55, -0.7, 0.55, -0.1, -0.5, -0.1, 0.55];
const squareBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, squareBuffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(square), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

// The circle, made of 40 triangles
const circleProgram = createProgram('1.0, 0.8, 0.3');
const circle = [];
for (let i = 0; i < 40; i += 1) {
  const a = (i / 40) * Math.PI * 2;
  const b = ((i + 1) / 40) * Math.PI * 2;
  circle.push(0.4, 0);
  circle.push(0.4 + Math.cos(a) * 0.3, Math.sin(a) * 0.53);
  circle.push(0.4 + Math.cos(b) * 0.3, Math.sin(b) * 0.53);
}
const circleBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, circleBuffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(circle), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

// Draw both
function draw(program, buffer, count) {
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, count);
}

gl.clearColor(0.1, 0.12, 0.2, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
draw(squareProgram, squareBuffer, 6);
draw(circleProgram, circleBuffer, 120);

const name = (object) => (object ? object.constructor.name : 'nothing');
const current = gl.getParameter(gl.CURRENT_PROGRAM);
console.log('program:', current === circleProgram ? 'circle' : 'other');
console.log('buffer:', name(gl.getParameter(gl.ARRAY_BUFFER_BINDING)));
console.log('vertex array:', name(gl.getParameter(gl.VERTEX_ARRAY_BINDING)));
console.log('depth test:', gl.isEnabled(gl.DEPTH_TEST));
console.log('viewport:', gl.getParameter(gl.VIEWPORT).join(', '));
console.log('clear color:', gl.getParameter(gl.COLOR_CLEAR_VALUE).join(', '));
