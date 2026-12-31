import { SIZE, STEP, WORLD, erode, findRivers, settle, shape } from './island.js';
import { createNoise, createRandom, fbm, toSeed } from './noise.js';

const FIRST = ['Bar', 'Tor', 'Kel', 'Mor', 'Sul', 'Fen', 'Ard', 'Hal', 'Ros', 'Vin', 'Lun', 'Cor'];
const LAST = ['vik', 'mar', 'den', 'holm', 'ney', 'gard', 'rock', 'fell', 'wick', 'lan', 'dor'];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function inventName(random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  return pick(FIRST) + (random() < 0.3 ? pick(['a', 'e', 'o']) : '') + pick(LAST);
}

// The highest points that have nothing higher around them
function findPeaks(heights, random) {
  const peaks = [];
  for (let row = 16; row < SIZE; row += 32) {
    for (let column = 16; column < SIZE; column += 32) {
      let best = row * SIZE + column;
      for (let y = row - 16; y < row + 16; y += 1) {
        for (let x = column - 16; x < column + 16; x += 1) {
          if (heights[y * SIZE + x] > heights[best]) best = y * SIZE + x;
        }
      }
      if (heights[best] > 220) peaks.push([best % SIZE, Math.floor(best / SIZE), heights[best]]);
    }
  }
  peaks.sort((a, b) => b[2] - a[2]);
  const chosen = [];
  for (const [x, y, height] of peaks) {
    if (chosen.every((peak) => Math.hypot(peak.column - x, peak.row - y) > 90)) {
      chosen.push({
        column: x, row: y, height, name: inventName(random),
        x: x * STEP - WORLD / 2, z: y * STEP - WORLD / 2
      });
    }
  }
  return chosen.slice(0, 8);
}

// Everything about an island, made from a single word
export function createWorld(word, onProgress = () => {}) {
  const seed = toSeed(word);
  const random = createRandom(seed);
  const heights = shape(seed);
  onProgress(0.15);
  settle(heights, 24, STEP * 0.78);
  onProgress(0.3);
  erode(heights, random, 110000, (done) => onProgress(0.3 + done * 0.5));
  settle(heights, 3, STEP * 0.95);
  const { water, lakes } = findRivers(heights);
  onProgress(0.85);

  // For the shaders: the direction of the ground, the rivers and the forest
  const noise = createNoise(random);
  const info = new Uint8Array(SIZE * SIZE * 4);
  const at = (x, y) => heights[clamp(y, 0, SIZE - 1) * SIZE + clamp(x, 0, SIZE - 1)];
  const wet = (x, y) => (lakes[y * SIZE + x]
    ? 1 : clamp(Math.log2(water[y * SIZE + x] / 260) / 5, 0, 0.8));
  const trees = [];
  for (let y = 1; y < SIZE - 1; y += 1) {
    for (let x = 1; x < SIZE - 1; x += 1) {
      const i = y * SIZE + x;
      const height = heights[i];
      const [nx, nz] = [at(x - 1, y) - at(x + 1, y), at(x, y - 1) - at(x, y + 1)];
      const length = Math.hypot(nx, STEP * 2, nz);
      const river = wet(x, y) * 0.5 + (wet(x - 1, y) + wet(x + 1, y) + wet(x, y - 1)
        + wet(x, y + 1)) * 0.125;
      const flat = (STEP * 2) / length;
      const wish = fbm(noise, x / 60, y / 60, 4) + 0.2 - height / 1800 + river * 0.2;
      const forest = height > 6 && height < 560 && flat > 0.74 ? clamp(wish * 6, 0, 1) : 0;
      info.set([(nx / length) * 127 + 128, (nz / length) * 127 + 128, river * 255, forest * 255],
        i * 4);
      if (random() < forest * 0.85 && river < 0.12) {
        const [tx, tz] = [x + random() - 0.5, y + random() - 0.5];
        trees.push([tx * STEP - WORLD / 2, height - 0.6, tz * STEP - WORLD / 2,
          8 + random() * 7 - height / 120]);
      }
    }
  }
  onProgress(0.95);
  return { word, heights, info, trees, peaks: findPeaks(heights, random) };
}
