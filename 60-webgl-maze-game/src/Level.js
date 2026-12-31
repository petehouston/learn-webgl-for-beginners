import { createMesh } from './gl.js';
import { TILE, WALL, createLightMap } from './lightmap.js';
import { Maze, createRandom } from './maze.js';

const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// A maze with everything the graphics card needs
export class Level {
  constructor(gl, plan) {
    this.maze = new Maze(plan);
    this.world = this.maze.size * TILE;
    this.lightMap = createLightMap(gl, this.maze);
    this.random = createRandom(plan.seed + 1);
    this.tops = Float32Array.from({ length: this.maze.size ** 2 },
      () => WALL * (0.84 + this.random() * 0.2));
    this.walls = this.buildWalls(gl);
    this.leaves = this.buildLeaves(gl);
    this.torches = this.maze.torches.map(({ x, y, wall }) => ({
      place: [(x + 0.5 + wall[0] * 0.38) * TILE, 1.7, (y + 0.5 + wall[1] * 0.38) * TILE],
      turn: Math.atan2(-wall[0], -wall[1])
    }));
    const fires = this.torches.flatMap(({ place: [x, y, z] }) => [x, y + 0.27, z, 0.24]);
    this.flames = createMesh(gl, [[[-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2], [fires, 4, 1]]);
  }

  topOf(x, y) {
    const { size } = this.maze;
    return x < 0 || y < 0 || x >= size || y >= size ? 0 : this.tops[y * size + x];
  }

  // Only the sides of the walls that somebody can see
  buildWalls(gl) {
    const { maze } = this;
    const [positions, normals, uvs, indices] = [[], [], [], []];
    const quad = (corners, normal, spots) => {
      const first = positions.length / 3;
      positions.push(...corners.flat());
      uvs.push(...spots.flat());
      for (let i = 0; i < 4; i += 1) normals.push(...normal);
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    };
    for (let y = 0; y < maze.size; y += 1) {
      for (let x = 0; x < maze.size; x += 1) {
        const [l, r, t, b] = [x, x + 1, y, y + 1].map((v) => v * TILE);
        const flat = (h) => quad([[l, h, b], [r, h, b], [r, h, t], [l, h, t]], [0, 1, 0],
          [[x, y + 1], [x + 1, y + 1], [x + 1, y], [x, y]]);
        if (maze.isOpen(x, y)) {
          flat(0);
          continue;
        }
        const top = this.topOf(x, y);
        flat(top);
        for (const [dx, dy] of SIDES) {
          const low = maze.isOpen(x + dx, y + dy) ? 0 : this.topOf(x + dx, y + dy);
          if (low >= top) continue;
          // The side that looks to dx, dy. From the front, it goes from left to right
          const [cx, cy] = [x + 0.5 + dx / 2, y + 0.5 + dy / 2];
          const [ax, ay] = [cx - dy / 2, cy + dx / 2];
          const [bx, by] = [cx + dy / 2, cy - dx / 2];
          const u = dx ? ay : ax;
          const across = dx ? by - ay : bx - ax;
          quad([[ax * TILE, low, ay * TILE], [bx * TILE, low, by * TILE],
            [bx * TILE, top, by * TILE], [ax * TILE, top, ay * TILE]], [dx, 0, dy],
          [[u, -low / TILE], [u + across, -low / TILE], [u + across, -top / TILE], [u, -top / TILE]]);
        }
      }
    }
    return createMesh(gl, [[positions, 3], [normals, 3], [uvs, 2]], indices);
  }

  // Grass at the foot of the walls, and ivy that hangs down from the top
  buildLeaves(gl) {
    const { maze, random } = this;
    const leaf = [0, 0, 0, 0.32, 0.05, 0.4, 0, -0.04, 1, 0, 0, 0, 0, -0.04, 1, -0.32, 0.05, 0.4];
    const [places, ways] = [[], []];
    const add = (place, size, way, tone) => {
      places.push(...place, size);
      ways.push(...way, tone);
    };
    for (let y = 0; y < maze.size; y += 1) {
      for (let x = 0; x < maze.size; x += 1) {
        if (!maze.isOpen(x, y)) continue;
        for (const [dx, dy] of SIDES) {
          if (maze.isOpen(x + dx, y + dy)) continue;
          const at = (across, away, h) => [
            (x + 0.5 + dx * (0.5 - away) + dy * across) * TILE, h,
            (y + 0.5 + dy * (0.5 - away) + dx * across) * TILE
          ];
          for (let i = random() * 9; i > 0; i -= 1) {
            const spot = at(random() - 0.5, random() ** 2 * 0.12, -0.02);
            for (let k = 0; k < 4; k += 1) {
              const way = [random() - 0.5, 1.1 + random(), random() - 0.5];
              add(spot, 0.12 + random() * 0.2, way, random());
            }
          }
          if (random() > 0.35) continue;
          const top = this.topOf(x + dx, y + dy);
          for (let i = 2 + random() * 6; i > 0; i -= 1) {
            const long = 0.4 + random() ** 2 * 2.2;
            let across = random() - 0.5;
            for (let down = -0.1; down < long; down += 0.085) {
              across += (random() - 0.5) * 0.03;
              const way = [-dx * 0.7 + (random() - 0.5) * 1.6, -0.9, -dy * 0.7 + (random() - 0.5) * 1.6];
              add(at(across, 0.012, top - down), 0.11 + random() * 0.08, way, random() * 0.8);
            }
          }
        }
      }
    }
    this.leafCount = places.length / 4;
    return createMesh(gl, [[leaf, 3], [places, 4, 1], [ways, 4, 1]]);
  }

  delete(gl) {
    [this.walls, this.leaves, this.flames].forEach((mesh) => mesh.delete());
    gl.deleteTexture(this.lightMap);
  }
}
