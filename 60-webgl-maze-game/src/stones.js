import { createLayers } from './gl.js';
import { createRandom } from './maze.js';

const SIZE = 512;

// Soft noise that repeats after `cells`
function createNoise(random) {
  const values = Float32Array.from({ length: 4096 }, random);
  return (x, y, cells) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [x - ix, y - iy].map((t) => t * t * (3 - 2 * t));
    const at = (cx, cy) => values[(((cx % cells) + ((cy % cells) * 57)) + cells * 131) & 4095];
    const top = at(ix, iy) * (1 - u) + at(ix + 1, iy) * u;
    const bottom = at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u;
    return top * (1 - v) + bottom * v;
  };
}

// Stones in rows. Each one has its own height, its own color and round edges
function layStones({ columns, rows, gap, seed }) {
  const random = createRandom(seed);
  const noise = createNoise(random);
  const stones = Array.from({ length: columns * rows * 2 }, () => [random(), random(), random()]);
  const heights = new Float32Array(SIZE * SIZE);
  const colors = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const [px, py] = [(i % SIZE) / SIZE, Math.floor(i / SIZE) / SIZE];
    let rough = 0;
    for (let k = 0, cells = 8; k < 5; k += 1, cells *= 2) {
      rough += noise(px * cells, py * cells, cells) / 2 ** (k + 1);
    }
    const y = py * rows + (noise(px * 16, py * 16, 16) - 0.5) * 0.12;
    const row = ((Math.floor(y) % rows) + rows) % rows;
    const x = px * columns + (row % 2) * 0.5 + (noise(px * 16 + 5, py * 16, 16) - 0.5) * 0.09;
    const column = ((Math.floor(x) % columns) + columns) % columns;
    const [high, tone] = stones[row * columns + column];
    const [fx, fy] = [x - Math.floor(x), y - Math.floor(y)];
    const edge = Math.min(Math.min(fx, 1 - fx) * (rows / columns), Math.min(fy, 1 - fy));
    const t = Math.max(0, Math.min(1, edge / gap));
    const stone = 1 - (1 - t) ** 2;
    heights[i] = stone * (0.55 + high * 0.3) + rough * 0.3;
    colors[i] = (0.35 + stone * 0.65) * (0.6 + tone * 0.45) * (0.65 + rough * 0.7);
  }
  return { heights, colors };
}

// Two pictures per material: where the surface points, and how bright it is
export function createStones(gl) {
  const walls = layStones({ columns: 3, rows: 6, gap: 0.16, seed: 3 });
  const floor = layStones({ columns: 3, rows: 3, gap: 0.08, seed: 8 });
  const layers = [walls, floor].map(({ heights, colors }) => {
    const data = new Uint8Array(SIZE * SIZE * 4);
    for (let i = 0; i < SIZE * SIZE; i += 1) {
      const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
      const right = heights[y * SIZE + ((x + 1) % SIZE)];
      const below = heights[((y + 1) % SIZE) * SIZE + x];
      data[i * 4] = Math.max(0, Math.min(255, 128 + (heights[i] - right) * 900));
      data[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (heights[i] - below) * 900));
      data[i * 4 + 2] = Math.max(0, Math.min(255, colors[i] * 230));
      data[i * 4 + 3] = Math.max(0, Math.min(255, heights[i] * 210));
    }
    return data;
  });
  return createLayers(gl, SIZE, layers);
}
