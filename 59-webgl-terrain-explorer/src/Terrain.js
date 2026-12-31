import { SIZE, STEP, WORLD } from './island.js';
import { createBuffer, createProgram } from './gl.js';
import { boxVisible, planes } from './mat4.js';
import fragment from './shaders/terrain.frag?raw';
import vertex from './shaders/terrain.vert?raw';

const CELLS = 32;                                          // each tile is a grid of 32 x 32
const SMALLEST = CELLS * STEP;                             // the finest tile has all points
const REACH = 3.4;                                         // more is sharper, but slower
const MOST = 1500;                                         // tiles in one picture

// The ground: large tiles in the distance, small ones close to the camera
export class Terrain {
  constructor(gl) {
    this.gl = gl;
    this.program = createProgram(gl, vertex, fragment);
    this.list = new Float32Array(MOST * 3);
    this.count = 0;
    this.build();
  }

  build() {
    const { gl } = this;
    const corners = [];
    const indices = [];
    for (let z = 0; z <= CELLS; z += 1) {
      for (let x = 0; x <= CELLS; x += 1) {
        corners.push(x, z);
        if (x === CELLS || z === CELLS) continue;
        const a = z * (CELLS + 1) + x;
        const b = a + CELLS + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    createBuffer(gl, 0, new Float32Array(corners), 2);
    this.tiles = createBuffer(gl, 1, this.list, 3, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    this.indices = indices.length;
  }

  // The lowest and the highest point of each tile, for all sizes
  setHeights(heights) {
    this.levels = [];
    let across = WORLD / SMALLEST;
    let level = { across, low: [], high: [] };
    for (let i = 0; i < across * across; i += 1) {
      const [left, top] = [(i % across) * CELLS, Math.floor(i / across) * CELLS];
      let [low, high] = [Infinity, -Infinity];
      for (let y = top; y <= Math.min(top + CELLS, SIZE - 1); y += 1) {
        for (let x = left; x <= Math.min(left + CELLS, SIZE - 1); x += 1) {
          low = Math.min(low, heights[y * SIZE + x]);
          high = Math.max(high, heights[y * SIZE + x]);
        }
      }
      level.low.push(low);
      level.high.push(high);
    }
    this.levels.push(level);
    while (across > 1) {
      const fine = level;
      across /= 2;
      level = { across, low: [], high: [] };
      for (let i = 0; i < across * across; i += 1) {
        const first = Math.floor(i / across) * 2 * fine.across + (i % across) * 2;
        const four = [first, first + 1, first + fine.across, first + fine.across + 1];
        level.low.push(Math.min(...four.map((k) => fine.low[k])));
        level.high.push(Math.max(...four.map((k) => fine.high[k])));
      }
      this.levels.push(level);
    }
  }

  // Start with one tile for the whole world. Close ones are cut into four, again and again
  choose(eye, matrix) {
    this.count = 0;
    const sides = planes(matrix);
    const visit = (depth, column, row) => {
      const { across, low, high } = this.levels[depth];
      const size = WORLD / across;
      const x = column * size - WORLD / 2;
      const z = row * size - WORLD / 2;
      const [bottom, top] = [low[row * across + column], high[row * across + column]];
      // -top instead of bottom: the reflection needs the tiles too
      if (!boxVisible(sides, [x, -top, z], [x + size, Math.max(top, 1), z + size])) return;
      const far = Math.hypot(
        Math.max(x - eye[0], 0, eye[0] - x - size),
        Math.max(bottom - eye[1], 0, eye[1] - top),
        Math.max(z - eye[2], 0, eye[2] - z - size)
      );
      if (depth && far < size * REACH) {
        for (let i = 0; i < 4; i += 1) visit(depth - 1, column * 2 + (i % 2), row * 2 + (i >> 1));
      } else if (this.count < MOST) {
        this.list.set([x, z, size], this.count * 3);
        this.count += 1;
      }
    };
    visit(this.levels.length - 1, 0, 0);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.tiles);
    this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, this.list, 0, this.count * 3);
  }

  draw(values) {
    const { gl } = this;
    this.program({ ...values, reach: REACH });
    gl.bindVertexArray(this.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, this.indices, gl.UNSIGNED_SHORT, 0, this.count);
  }
}
