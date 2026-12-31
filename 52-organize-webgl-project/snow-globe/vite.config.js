import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// Turns .vert and .frag files into text and puts in the files behind #include
function shaders() {
  const read = (file, watch, seen = new Set()) => {
    if (seen.has(file)) return '';
    seen.add(file);
    watch(file);
    return readFileSync(file, 'utf8').replace(/^#include "(.+)"$/gm,
      (_, name) => read(resolve(dirname(file), name), watch, seen));
  };
  return {
    name: 'shaders',
    enforce: 'pre',
    load(id) {
      if (!/\.(vert|frag)$/.test(id)) return null;
      return `export default ${JSON.stringify(read(id, (file) => this.addWatchFile(file)))}`;
    }
  };
}

export default { plugins: [shaders()] };
