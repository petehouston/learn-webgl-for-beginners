// The same seed always gives the same numbers
export function createRandom(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// A maze is a grid of tiles, and each one is a wall (0) or open (1).
// Rooms are at the odd places, and the tiles between them can be opened
export class Maze {
  constructor({ rooms, loops, halls, keys, ghosts, seed }) {
    this.random = createRandom(seed);
    this.size = rooms * 2 + 1;
    this.open = new Uint8Array(this.size * this.size);
    this.start = [1, 1];
    this.carve(rooms);
    this.placeExit();
    this.addLoops(loops);
    this.addHalls(halls);
    this.placeThings(keys, ghosts);
  }

  isOpen(x, y) {
    return x >= 0 && y >= 0 && x < this.size && y < this.size && this.open[y * this.size + x] === 1;
  }

  // Walk around at random. At a dead end, go back until there's a new way
  carve(rooms) {
    const way = [this.start];
    this.open[this.size + 1] = 1;
    while (way.length) {
      const [x, y] = way.at(-1);
      const free = SIDES.filter(([dx, dy]) => {
        const [nx, ny] = [x + dx * 2, y + dy * 2];
        return nx > 0 && ny > 0 && nx < rooms * 2 && ny < rooms * 2 && !this.isOpen(nx, ny);
      });
      if (!free.length) {
        way.pop();
        continue;
      }
      const [dx, dy] = free[Math.floor(this.random() * free.length)];
      this.open[(y + dy) * this.size + x + dx] = 1;
      this.open[(y + dy * 2) * this.size + x + dx * 2] = 1;
      way.push([x + dx * 2, y + dy * 2]);
    }
  }

  // How many steps is it from here to every other tile? -1 means there's no way
  distances([sx, sy], blocked = () => false) {
    const { size } = this;
    const steps = new Int16Array(size * size).fill(-1);
    const queue = [[sx, sy]];
    steps[sy * size + sx] = 0;
    for (const [x, y] of queue) {
      for (const [dx, dy] of SIDES) {
        const [nx, ny] = [x + dx, y + dy];
        if (!this.isOpen(nx, ny) || steps[ny * size + nx] >= 0 || blocked(nx, ny)) continue;
        steps[ny * size + nx] = steps[y * size + x] + 1;
        queue.push([nx, ny]);
      }
    }
    return steps;
  }

  neighbors(x, y) {
    return SIDES.filter(([dx, dy]) => this.isOpen(x + dx, y + dy));
  }

  // The exit is as far away as possible, and a gate stands in front of it
  placeExit() {
    const steps = this.distances(this.start);
    let best = 0;
    steps.forEach((value, i) => { if (value > steps[best]) best = i; });
    const [x, y] = [best % this.size, Math.floor(best / this.size)];
    const [dx, dy] = this.neighbors(x, y)[0];
    this.exit = [x, y];
    this.gate = [x + dx, y + dy];
    this.gateTurned = dx !== 0;
  }

  // Without loops, there's only one way, and no chance to run from a ghost
  addLoops(share) {
    for (let y = 1; y < this.size; y += 2) {
      for (let x = 1; x < this.size; x += 2) {
        if (this.neighbors(x, y).length > 1 || this.random() > share) continue;
        const walls = SIDES.filter(([dx, dy]) => this.isOpen(x + dx * 2, y + dy * 2)
          && !this.isOpen(x + dx, y + dy) && !this.nearExit(x + dx * 2, y + dy * 2));
        if (this.nearExit(x, y) || !walls.length) continue;
        const [dx, dy] = walls[Math.floor(this.random() * walls.length)];
        this.open[(y + dy) * this.size + x + dx] = 1;
      }
    }
  }

  nearExit(x, y) {
    return Math.abs(x - this.exit[0]) + Math.abs(y - this.exit[1]) < 2;
  }

  // Some open places, so it isn't only corridors
  addHalls(count) {
    for (let tries = 0; count > 0 && tries < 100; tries += 1) {
      const x = 1 + Math.floor(this.random() * (this.size / 2 - 2)) * 2;
      const y = 1 + Math.floor(this.random() * (this.size / 2 - 2)) * 2;
      const [ex, ey] = this.exit;
      if (ex > x - 3 && ex < x + 5 && ey > y - 3 && ey < y + 5) continue;
      for (let i = 0; i < 9; i += 1) {
        this.open[(y + Math.floor(i / 3)) * this.size + x + (i % 3)] = 1;
      }
      count -= 1;
    }
  }

  // Each thing goes to the place that's farthest from everything before it
  placeThings(keys, ghosts) {
    const behind = (x, y) => x === this.gate[0] && y === this.gate[1];
    const near = Array.from(this.distances(this.start, behind));
    const inFront = this.distances(this.gate, (x, y) => this.exit[0] === x && this.exit[1] === y);
    near.forEach((value, i) => { near[i] = Math.min(value, inFront[i]); });
    const pick = (chance) => {
      let best = 0;
      for (let i = 0; i < near.length; i += 1) {
        if (near[i] * (1 - chance * this.random()) > near[best]) best = i;
      }
      const tile = [best % this.size, Math.floor(best / this.size)];
      this.distances(tile, behind).forEach((value, i) => { near[i] = Math.min(near[i], value); });
      return tile;
    };
    this.keys = Array.from({ length: keys }, () => pick(0.2));
    this.ghosts = Array.from({ length: ghosts }, () => pick(0.4));
    this.bottles = Array.from({ length: Math.ceil(this.size / 4) }, () => pick(0.5));
    this.placeTorches();
  }

  // Torches hang on walls, never too close to each other
  placeTorches() {
    this.torches = [];
    for (let i = 0; i < this.size * this.size; i += 1) {
      const x = Math.floor(this.random() * this.size);
      const y = Math.floor(this.random() * this.size);
      const wall = SIDES.find(([dx, dy]) => !this.isOpen(x + dx, y + dy));
      if (!this.isOpen(x, y) || !wall) continue;
      if (this.torches.some((torch) => Math.hypot(torch.x - x, torch.y - y) < 4.5)) continue;
      this.torches.push({ x, y, wall });
    }
  }

  // Is the straight line between two points free? In tiles, with fractions
  sees(ax, ay, bx, by) {
    const far = Math.hypot(bx - ax, by - ay);
    const steps = Math.ceil(far * 6);
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      if (!this.isOpen(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t))) return false;
    }
    return true;
  }
}
