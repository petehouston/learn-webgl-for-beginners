import { createPicture } from './gl.js';

export const TILE = 2.4;                                   // meters
export const WALL = 3.4;                                   // how high the walls are
export const MOON = [0.52, 0.72, -0.46];                   // the direction to the moon
const DETAIL = 8;                                          // points per tile

// The light of all torches from above, and in the last number the shadow of the moon.
// It's calculated once per level, with real shadows
export function createLightMap(gl, maze) {
  const size = maze.size * DETAIL;
  const light = new Float32Array(size * size);
  const reach = 6.5;
  for (const { x, y, wall } of maze.torches) {
    const [tx, ty] = [x + 0.5 + wall[0] * 0.3, y + 0.5 + wall[1] * 0.3];
    const [left, top] = [tx, ty].map((v) => Math.max(0, Math.floor((v - reach) * DETAIL)));
    const [right, bottom] = [tx, ty].map((v) => Math.min(size, Math.ceil((v + reach) * DETAIL)));
    for (let row = top; row < bottom; row += 1) {
      for (let column = left; column < right; column += 1) {
        const [px, py] = [(column + 0.5) / DETAIL, (row + 0.5) / DETAIL];
        const far = Math.hypot(px - tx, py - ty);
        if (far > reach || !maze.isOpen(Math.floor(px), Math.floor(py))) continue;
        if (!maze.sees(tx, ty, px, py)) continue;
        light[row * size + column] += (1 - far / reach) ** 2 / (0.35 + far * far * 0.5);
      }
    }
  }

  const data = new Uint8Array(size * size * 4);
  const slope = MOON[1] / Math.hypot(MOON[0], MOON[2]);
  const [mx, my] = [MOON[0], MOON[2]].map((v) => v / Math.hypot(MOON[0], MOON[2]));
  for (let i = 0; i < size * size; i += 1) {
    const [column, row] = [i % size, Math.floor(i / size)];
    // Blur: take the average with the neighbors that are open too
    let [sum, count] = [0, 0];
    for (let k = 0; k < 9; k += 1) {
      const [nx, ny] = [column + (k % 3) - 1, row + Math.floor(k / 3) - 1];
      if (!maze.isOpen(Math.floor(nx / DETAIL), Math.floor(ny / DETAIL))) continue;
      sum += light[ny * size + nx];
      count += 1;
    }
    // Walk toward the moon until there's a wall. Below its shadow, it's dark
    let dark = 0;
    const [px, py] = [(column + 0.5) / DETAIL, (row + 0.5) / DETAIL];
    for (let far = 0.1; far < 4; far += 0.1) {
      const [sx, sy] = [Math.floor(px + mx * far), Math.floor(py + my * far)];
      if (sx < 0 || sy < 0 || sx >= maze.size || sy >= maze.size) break;
      if (maze.isOpen(sx, sy)) continue;
      dark = Math.max(0, 1 - (far * TILE * slope) / WALL);
      break;
    }
    const value = count ? Math.sqrt(sum / count / 3) * 255 : 0;
    data.set([Math.min(255, value), 0, 0, dark * 255], i * 4);
  }
  return createPicture(gl, size, data);
}
