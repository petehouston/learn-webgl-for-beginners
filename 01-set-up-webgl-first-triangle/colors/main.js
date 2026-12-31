const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

// 1. Two small programs for the graphics card
const vertexSource = `#version 300 es
in vec2 position;
in vec3 cornerColor;
out vec3 mixed;

void main() {
  gl_Position = vec4(position, 0.0, 1.0);
  mixed = cornerColor;
}
`;

const fragmentSource = `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;

void main() {
  color = vec4(mixed, 1.0);
}
`;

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

// 2. The three corners
const corners = new Float32Array([
  0, 0.7,
  -0.6, -0.6,
  0.6, -0.6
]);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);

// 3. How to read them
const position = gl.getAttribLocation(program, 'position');
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

const colors = new Float32Array([
  1, 0.35, 0.3,
  0.25, 0.9, 0.55,
  0.3, 0.5, 1
]);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
const cornerColor = gl.getAttribLocation(program, 'cornerColor');
gl.enableVertexAttribArray(cornerColor);
gl.vertexAttribPointer(cornerColor, 3, gl.FLOAT, false, 0, 0);

// 4. Draw
gl.clearColor(0.1, 0.12, 0.2, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 3);
