const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const vertexSource = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform float cell;      // how many real pixels make one big pixel
uniform vec2 a, b, c;    // the corners in pixels
out vec4 color;

float side(vec2 p, vec2 from, vec2 to) {
  vec2 d = to - from;
  vec2 q = p - from;
  return d.x * q.y - d.y * q.x;
}

void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 middle = (floor(p / cell) + 0.5) * cell;
  bool inside = side(middle, a, b) > 0.0 && side(middle, b, c) > 0.0
    && side(middle, c, a) > 0.0;

  color = inside ? vec4(1.0, 0.6, 0.2, 1.0) : vec4(0.13, 0.16, 0.26, 1.0);
  if (cell > 1.0) {
    vec2 edge = mod(p, cell);
    if (edge.x < 1.0 || edge.y < 1.0) color.rgb *= 0.75;
    vec3 mark = inside ? vec3(0.3, 0.1, 0.0) : vec3(0.4, 0.45, 0.6);
    if (distance(p, middle) < 2.2) color.rgb = mark;
  }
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

// One triangle that is larger than the canvas and covers all of it
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

function set(name, ...v) {
  gl[`uniform${v.length}f`](gl.getUniformLocation(program, name), ...v);
}
gl.enable(gl.SCISSOR_TEST);
for (const [left, cell] of [[0, 1], [410, 20]]) {
  gl.viewport(left, 0, 390, 450);
  gl.scissor(left, 0, 390, 450);
  set('cell', cell);
  set('a', left + 40, 60);
  set('b', left + 350, 130);
  set('c', left + 150, 400);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
