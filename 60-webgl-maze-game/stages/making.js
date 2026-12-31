import { createLightMap } from '../src/lightmap.js';
import { Maze } from '../src/maze.js';

const plan = { rooms: 10, loops: 0.7, halls: 3, keys: 3, ghosts: 3, seed: 5 };
const context = document.querySelector('#canvas').getContext('2d');
function show(slot, maze, color) {
  const size = 246 / maze.size;
  for (let y = 0; y < maze.size * 8; y += 1) {
    for (let x = 0; x < maze.size * 8; x += 1) {
      const open = maze.isOpen(Math.floor(x / 8), Math.floor(y / 8));
      context.fillStyle = open ? color(x, y) : '#1b2338';
      context.fillRect(slot * 250 + 2 + (x * size) / 8, (y * size) / 8, size / 8 + 0.6, size / 8 + 0.6);
    }
  }
}

show(0, new Maze({ ...plan, loops: 0, halls: 0 }), () => '#8b95b5');
const maze = new Maze(plan);
show(1, maze, () => '#8b95b5');
// We only want the numbers, so this isn't a real WebGL context. It just catches the picture
let map;
createLightMap(new Proxy({}, {
  get: () => (...values) => { if (values.length === 9) map = values[8]; }
}), maze);
const at = (x, y, i) => map[(y * maze.size * 8 + x) * 4 + i] / 255;
show(2, maze, (x, y) => {
  const light = at(x, y, 0) ** 1.4;
  return `rgb(${30 + light * 330} ${30 + light * 190} ${45 + light * 60})`;
});
show(3, maze, (x, y) => (at(x, y, 3) > 0 ? '#2b3553' : '#a9bdf2'));
