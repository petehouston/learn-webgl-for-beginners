import { createNoise, createRandom, fbm, ridges } from './noise.js';

export const SIZE = 1024;                                  // points in each direction
export const STEP = 10;                                    // meters between two points
export const WORLD = SIZE * STEP;
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 1. The rough shape from noise, in meters
export function shape(seed) {
  const noise = createNoise(createRandom(seed));
  const heights = new Float32Array(SIZE * SIZE);
  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      const x = (column / SIZE) * 2 - 1;
      const y = (row / SIZE) * 2 - 1;
      // Bend the coordinates, so nothing looks like a grid
      const bx = x + fbm(noise, x * 2 + 5, y * 2, 3) * 0.35;
      const by = y + fbm(noise, x * 2, y * 2 + 9, 3) * 0.35;
      const middle = Math.hypot(x * 1.02, y * 1.12) + fbm(noise, x * 3 + 40, y * 3, 5) * 0.42;
      const land = smoothstep(0.92, 0.3, middle);
      const mountains = smoothstep(0.34, 0.85, land + fbm(noise, x * 2 + 70, y * 2, 2) * 0.5);
      const hills = fbm(noise, bx * 7, by * 7, 6) * 160;
      const peaks = ridges(noise, bx * 3.2, by * 3.2, 7) ** 1.5 * 1250;
      const base = -70 + land * 150 + mountains * 160;
      heights[row * SIZE + column] = base + land * hills + mountains * land * peaks;
    }
  }
  return heights;
}

// 2. Slopes. Where it's too steep, rocks break off and pile up below
export function settle(heights, rounds, steepest) {
  for (let round = 0; round < rounds; round += 1) {
    // Forward and backward in turns, so the rocks don't all fall to the same side
    const [first, step] = round % 2 ? [SIZE * (SIZE - 1) - 1, -1] : [SIZE, 1];
    for (let k = 0, i = first; k < SIZE * (SIZE - 2); k += 1, i += step) {
      for (const next of [i + 1, i - 1, i + SIZE, i - SIZE]) {
        const extra = heights[i] - heights[next] - steepest;
        if (extra <= 0) continue;
        heights[i] -= extra * 0.3;
        heights[next] += extra * 0.3;
      }
    }
  }
}

// 3. Rain. Each drop runs downhill, takes sand with it and drops it where it gets slow
export function erode(heights, random, drops, onProgress) {
  const brush = [];
  for (let y = -3; y <= 3; y += 1) {
    for (let x = -3; x <= 3; x += 1) {
      const weight = Math.max(0, 3.2 - Math.hypot(x, y));
      if (weight) brush.push([y * SIZE + x, weight]);
    }
  }
  const total = brush.reduce((sum, [, weight]) => sum + weight, 0);
  brush.forEach((part) => { part[1] /= total; });

  for (let drop = 0; drop < drops; drop += 1) {
    if (drop % 10000 === 0) onProgress(drop / drops);
    let x = 4 + random() * (SIZE - 9);
    let y = 4 + random() * (SIZE - 9);
    let [dx, dy, speed, water, sand] = [0, 0, 1, 1, 0];
    for (let life = 0; life < 48; life += 1) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const [u, v] = [x - ix, y - iy];
      const i = iy * SIZE + ix;
      const [a, b, c, d] = [heights[i], heights[i + 1], heights[i + SIZE], heights[i + SIZE + 1]];
      const height = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
      if (height < -4) break;
      // Downhill, but with a bit of the old direction
      dx = dx * 0.08 - ((b - a) * (1 - v) + (d - c) * v) * 0.92;
      dy = dy * 0.08 - ((c - a) * (1 - u) + (d - b) * u) * 0.92;
      const length = Math.hypot(dx, dy);
      if (length < 1e-6) break;
      x += dx /= length;
      y += dy /= length;
      if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) break;

      const [nx, ny] = [Math.floor(x), Math.floor(y)];
      const [s, t] = [x - nx, y - ny];
      const n = ny * SIZE + nx;
      const next = (heights[n] * (1 - s) + heights[n + 1] * s) * (1 - t)
        + (heights[n + SIZE] * (1 - s) + heights[n + SIZE + 1] * s) * t;
      const fall = height - next;
      const space = Math.max(fall, 0.1) * speed * water * 2.4 - sand;
      if (fall < 0 || space < 0) {
        const amount = fall < 0 ? Math.min(-fall, sand) : -space * 0.3;
        sand -= amount;
        heights[i] += amount * (1 - u) * (1 - v);
        heights[i + 1] += amount * u * (1 - v);
        heights[i + SIZE] += amount * (1 - u) * v;
        heights[i + SIZE + 1] += amount * u * v;
      } else {
        const amount = Math.min(space * 0.3, fall);
        sand += amount;
        for (const [offset, weight] of brush) heights[i + offset] -= amount * weight;
      }
      speed = Math.min(6, Math.sqrt(Math.max(0, speed * speed + fall * 0.4)));
      water *= 0.985;
    }
  }
}

// 4. Rivers. Start at the sea and walk uphill: every point learns where its water goes
export function findRivers(heights) {
  const levels = Array.from({ length: 8000 }, () => []);
  const down = new Int32Array(SIZE * SIZE).fill(-1);
  const lakes = new Uint8Array(SIZE * SIZE);
  const order = [];
  const level = (height) => Math.max(0, Math.min(7999, Math.floor(height * 4)));
  const around = [-1, 1, -SIZE, SIZE, -SIZE - 1, -SIZE + 1, SIZE - 1, SIZE + 1];
  heights.forEach((height, i) => {
    const [column, row] = [i % SIZE, Math.floor(i / SIZE)];
    if (height > 0 && column && row && column < SIZE - 1 && row < SIZE - 1) return;
    down[i] = i;
    levels[0].push(i);
  });
  for (let now = 0; now < levels.length; now += 1) {
    for (const i of levels[now]) {                         // grows while we walk through it
      for (const offset of around) {
        const next = i + offset;
        if (down[next] !== -1 || next < 0 || next >= down.length) continue;
        down[next] = i;
        if (heights[i] - heights[next] > 1.5) lakes[next] = 1;   // below the outlet: a lake
        heights[next] = Math.max(heights[next], heights[i] + 0.005);
        order.push(next);
        levels[Math.max(now, level(heights[next]))].push(next);
      }
    }
    levels[now] = null;
  }
  // From the top to the sea, each point hands its water down
  const water = new Float32Array(SIZE * SIZE).fill(1);
  for (let i = order.length - 1; i >= 0; i -= 1) water[down[order[i]]] += water[order[i]];
  return { water, lakes };
}
