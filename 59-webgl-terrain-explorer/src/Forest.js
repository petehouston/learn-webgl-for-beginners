import { createBuffer, createProgram } from './gl.js';
import { boxVisible, planes } from './mat4.js';
import fragment from './shaders/tree.frag?raw';
import vertex from './shaders/tree.vert?raw';

const RANGE = 2400;                                        // meters. Behind it, trees are a color
const SIDES = 6;

// Three cones on top of each other. The fourth number makes the lower edges darker
function createTree() {
  const points = [];
  for (const [bottom, top, radius] of [[0.08, 0.55, 0.24], [0.32, 0.78, 0.18], [0.58, 1, 0.12]]) {
    for (let i = 0; i < SIDES; i += 1) {
      const [a, b] = [i, i + 1].map((k) => (k / SIDES) * Math.PI * 2);
      points.push(Math.cos(b) * radius, bottom, Math.sin(b) * radius, 0.55);
      points.push(Math.cos(a) * radius, bottom, Math.sin(a) * radius, 0.55);
      points.push(0, top, 0, 1.3);
    }
  }
  return new Float32Array(points);
}

export class Forest {
  constructor(gl) {
    this.gl = gl;
    this.program = createProgram(gl, vertex, fragment);
    const tree = createTree();
    this.points = tree.length / 4;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    createBuffer(gl, 0, tree, 4);
    this.buffer = createBuffer(gl, 1, new Float32Array(4), 4, true);
  }

  setTrees({ data, groups }) {
    this.groups = groups;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, this.gl.STATIC_DRAW);
  }

  draw(values) {
    const { gl } = this;
    const { eye, matrix } = values;
    const sides = planes(matrix);
    this.program({ ...values, range: RANGE });
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    this.count = 0;
    for (const { x, z, first, count } of this.groups) {
      if (Math.hypot(x - eye[0], z - eye[2]) > RANGE + 460) continue;
      if (!boxVisible(sides, [x - 330, 0, z - 330], [x + 330, 800, z + 330])) continue;
      // This square begins at another place in the list
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 16, first * 16);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, this.points, count);
      this.count += count;
    }
  }
}
