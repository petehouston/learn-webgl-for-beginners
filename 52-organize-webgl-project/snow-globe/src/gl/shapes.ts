export interface Shape {
  position: number[];
  normal: number[];
  indices: number[];
}

// Turns an outline of [radius, height] points around the y axis, from bottom to top
export function lathe(outline: number[][], columns = 48, smooth = false): Shape {
  const shape: Shape = { position: [], normal: [], indices: [] };
  const slope = (i: number) => {
    const [a, b] = [outline[Math.max(0, i)], outline[Math.min(outline.length - 1, i + 1)]];
    const [dr, dy] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.hypot(dr, dy) || 1;
    return [dy / length, -dr / length];
  };
  for (let i = 0; i < outline.length - 1; i += 1) {
    const first = shape.position.length / 3;
    for (const end of [i, i + 1]) {
      const around = smooth ? [slope(end - 1), slope(end)] : [slope(i)];
      const n = [0, 1].map((k) => around.reduce((sum, part) => sum + part[k], 0) / around.length);
      for (let c = 0; c <= columns; c += 1) {
        const angle = (c / columns) * Math.PI * 2;
        const [x, z] = [Math.sin(angle), Math.cos(angle)];
        shape.position.push(x * outline[end][0], outline[end][1], z * outline[end][0]);
        shape.normal.push(x * n[0], n[1], z * n[0]);
      }
    }
    for (let c = 0; c < columns; c += 1) {
      const a = first + c;
      const b = a + columns + 1;
      shape.indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return shape;
}

export function box(width: number, height: number, depth: number): Shape {
  const shape: Shape = { position: [], normal: [], indices: [] };
  for (let axis = 0; axis < 3; axis += 1) {
    for (const side of [-1, 1]) {
      const first = shape.position.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 0, 0];
        p[axis] = side;
        p[(axis + 1) % 3] = u * side;
        p[(axis + 2) % 3] = v;
        shape.position.push((p[0] * width) / 2, (p[1] * height) / 2, (p[2] * depth) / 2);
        const n = [0, 0, 0];
        n[axis] = side;
        shape.normal.push(...n);
      }
      shape.indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  }
  return shape;
}

// A house roof: the box from above, but its upper edge has no width
export function roof(width: number, height: number, depth: number): Shape {
  const shape: Shape = { position: [], normal: [], indices: [] };
  const face = (...points: number[][]) => {
    const first = shape.position.length / 3;
    const [a, b, c] = points;
    const [u, v] = [b, c].map((point) => point.map((value, i) => value - a[i]));
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...n);
    for (const point of points) {
      shape.position.push(...point);
      shape.normal.push(...n.map((value) => value / length));
    }
    for (let i = 2; i < points.length; i += 1) shape.indices.push(first, first + i - 1, first + i);
  };
  const [w, d] = [width / 2, depth / 2];
  face([-w, 0, d], [w, 0, d], [w, height, 0], [-w, height, 0]);
  face([w, 0, -d], [-w, 0, -d], [-w, height, 0], [w, height, 0]);
  face([w, 0, d], [w, 0, -d], [w, height, 0]);
  face([-w, 0, -d], [-w, 0, d], [-w, height, 0]);
  return shape;
}
