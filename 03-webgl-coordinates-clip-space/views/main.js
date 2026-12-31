const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertexSource = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform vec3 tint;
out vec4 color;
void main() {
  color = vec4(tint, 1.0);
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
const tint = gl.getUniformLocation(program, 'tint');

// A star: five triangles around the middle and a pentagon inside
const star = [];
for (let i = 0; i < 10; i += 1) {
  const point = (k) => {
    const angle = Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? 0.4 : 1.15;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  };
  star.push(0, 0, ...point(i), ...point(i + 1));
}
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(star), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

gl.clearColor(0.1, 0.12, 0.18, 1);
gl.clear(gl.COLOR_BUFFER_BIT);

function view(left, bottom, width, height, r, g, b) {
  gl.viewport(left, bottom, width, height);
  gl.uniform3f(tint, r, g, b);
  gl.drawArrays(gl.TRIANGLES, 0, star.length / 2);
}
view(20, 20, 410, 410, 1, 0.8, 0.3);
view(460, 240, 190, 190, 0.95, 0.45, 0.4);
view(460, 20, 190, 190, 0.4, 0.8, 0.6);
view(680, 20, 100, 410, 0.45, 0.65, 1);
