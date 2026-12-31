import { SIZE, erode, findRivers, settle, shape } from '../src/island.js';
import { createRandom, toSeed } from '../src/noise.js';

// The middle of the map from above, with light from the top left
const context = document.querySelector('#canvas').getContext('2d');
function show(slot, heights, isWater = () => false) {
  const image = context.createImageData(246, 246);
  for (let i = 0; i < 246 * 246; i += 1) {
    const at = (140 + Math.floor(i / 246) * 3) * SIZE + 150 + (i % 246) * 3;
    const height = heights[at];
    const light = 0.75 + (height - heights[at - 1] + height - heights[at - SIZE]) / 60;
    let color = [115 + height * 0.09, 125 + height * 0.08, 90 + height * 0.11];
    if (height < 0) color = [40, 90, 130];
    if (height > 0 && isWater(at)) color = [70, 150, 215];
    image.data.set([...color.map((value) => value * (height < 0 ? 1 : light)), 255], i * 4);
  }
  context.putImageData(image, slot * 250 + 2, 0);
}

const seed = toSeed('coral');
const heights = shape(seed);
show(0, heights);
settle(heights, 24, 7.8);
show(1, heights);
erode(heights, createRandom(seed), 110000, () => {});
settle(heights, 3, 9.5);
show(2, heights);
const { water, lakes } = findRivers(heights);
show(3, heights, (i) => lakes[i] || water[i] > 700);
