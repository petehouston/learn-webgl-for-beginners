// The six walls of the visible space, from projection * view
export function getWalls(m) {
  const row = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]];
  const w = row(3);
  return [0, 1, 2].flatMap((axis) => [1, -1].map((side) => {
    const wall = row(axis).map((value, i) => w[i] + side * value);
    const length = Math.hypot(wall[0], wall[1], wall[2]);
    return wall.map((value) => value / length);
  }));
}

// Is a ball with this center and radius at least partly inside?
export function isVisible(walls, [x, y, z], radius) {
  return walls.every(([a, b, c, d]) => a * x + b * y + c * z + d > -radius);
}
