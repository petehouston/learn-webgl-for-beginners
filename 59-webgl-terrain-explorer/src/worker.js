import { WORLD } from './island.js';
import { createWorld } from './world.js';

// The island is made in here, so the page never freezes
onmessage = ({ data: word }) => {
  const world = createWorld(word, (progress) => postMessage({ progress }));
  world.trees = groupTrees(world.trees);
  postMessage({ world }, [world.heights.buffer, world.info.buffer, world.trees.data.buffer]);
};

// Trees that stand close together go next to each other in the list, in squares of 640 meters
function groupTrees(trees) {
  const line = (value) => Math.floor((value + WORLD / 2) / 640);
  const square = (tree) => line(tree[2]) * 16 + line(tree[0]);
  trees.sort((a, b) => square(a) - square(b));
  const groups = [];
  trees.forEach((tree, i) => {
    const id = square(tree);
    if (groups.at(-1)?.id !== id) {
      groups.push({ id, first: i, count: 0, x: (id % 16) * 640 - 4800,
        z: Math.floor(id / 16) * 640 - 4800 });
    }
    groups.at(-1).count += 1;
  });
  return { data: new Float32Array(trees.flat()), groups };
}
