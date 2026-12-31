import { createProgram } from '/lib/program.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
layout(location = 3) in vec3 tint;
out vec3 mixed;
void main() {
  gl_Position = vec4(position * vec2(0.5625, 1.0), 0.0, 1.0);
  mixed = tint;
}`, `#version 300 es
precision highp float;
in vec3 mixed;
out vec4 color;
void main() {
  color = vec4(mixed, 1.0);
}`);

function createShape(positions, tints) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);            // from here on, everything is written on this card
  attribute(0, 2, positions);
  attribute(3, 3, tints);
  gl.bindVertexArray(null);           // done
  return { vao, count: positions.length / 2 };
}

function attribute(location, size, numbers) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
}

// Repeats one color for each corner
const paint = (count, ...rgb) => Array(count).fill(rgb).flat();

const wall = createShape(
  [-1.1, -0.6, 0.1, -0.6, -1.1, 0.2, -1.1, 0.2, 0.1, -0.6, 0.1, 0.2],
  paint(6, 0.96, 0.86, 0.7)
);
const roof = createShape([-1.25, 0.2, 0.25, 0.2, -0.5, 0.75], paint(3, 0.8, 0.33, 0.28));
const door = createShape(
  [-0.65, -0.6, -0.35, -0.6, -0.65, -0.1, -0.65, -0.1, -0.35, -0.6, -0.35, -0.1],
  paint(6, 0.45, 0.28, 0.18)
);
const tree = createShape(
  [0.72, -0.6, 0.88, -0.6, 0.8, 0,
    0.4, -0.3, 1.2, -0.3, 0.8, 0.3,
    0.48, 0, 1.12, 0, 0.8, 0.6],
  [...paint(3, 0.4, 0.26, 0.17), ...paint(3, 0.2, 0.5, 0.35), ...paint(3, 0.28, 0.62, 0.42)]
);

gl.clearColor(0.7, 0.87, 0.95, 1);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
for (const shape of [wall, roof, door, tree]) {
  gl.bindVertexArray(shape.vao);
  gl.drawArrays(gl.TRIANGLES, 0, shape.count);
}

gl.bindVertexArray(roof.vao);
for (const location of [0, 1, 3]) {
  const ask = (what) => gl.getVertexAttrib(location, what);
  console.log(
    `attribute ${location}:`,
    ask(gl.VERTEX_ATTRIB_ARRAY_ENABLED) ? 'on' : 'off',
    `size ${ask(gl.VERTEX_ATTRIB_ARRAY_SIZE)}`,
    ask(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING) ? 'with a buffer' : 'no buffer'
  );
}
