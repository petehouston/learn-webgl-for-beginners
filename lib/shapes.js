import { normalize } from './vec3.js';

// Bends a grid into a shape. place(u, v) returns { position, normal }
export function grid(columns, rows, place) {
  const shape = { position: [], normal: [], uv: [], indices: [] };
  for (let row = 0; row <= rows; row += 1) {
    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const v = row / rows;
      const { position, normal } = place(u, v);
      shape.position.push(...position);
      shape.normal.push(...normal);
      shape.uv.push(u, v);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      shape.indices.push(a, a + 1, b + 1, a, b + 1, b);
    }
  }
  return shape;
}

// Puts several shapes into one
export function join(...shapes) {
  const all = { position: [], normal: [], uv: [], indices: [] };
  for (const shape of shapes) {
    const start = all.position.length / 3;
    for (const v of shape.position) all.position.push(v);
    for (const v of shape.normal) all.normal.push(v);
    for (const v of shape.uv) all.uv.push(v);
    for (const i of shape.indices) all.indices.push(start + i);
  }
  return all;
}

export function box(width = 1, height = 1, depth = 1) {
  const size = [width / 2, height / 2, depth / 2];
  // out, right, up
  const sides = [
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]
  ];
  return join(...sides.map(([out, right, up]) => grid(1, 1, (u, v) => ({
    position: size.map((s, i) => s * (out[i] + right[i] * (u * 2 - 1) + up[i] * (v * 2 - 1))),
    normal: out
  }))));
}

// Lies flat and looks up
export function plane(width = 1, depth = 1, columns = 1, rows = 1) {
  return grid(columns, rows, (u, v) => ({
    position: [(u - 0.5) * width, 0, (0.5 - v) * depth],
    normal: [0, 1, 0]
  }));
}

export function sphere(radius = 1, columns = 48, rows = 24) {
  return grid(columns, rows, (u, v) => {
    const around = u * Math.PI * 2;
    const up = (v - 0.5) * Math.PI;
    const normal = [
      Math.cos(up) * Math.sin(around), Math.sin(up), Math.cos(up) * Math.cos(around)
    ];
    return { position: normal.map((n) => n * radius), normal };
  });
}

// Turns an outline around the y axis: [[radius, height], ...] from bottom to top
export function lathe(outline, columns = 48) {
  const parts = [];
  for (let i = 0; i < outline.length - 1; i += 1) {
    const [r0, y0] = outline[i];
    const [r1, y1] = outline[i + 1];
    const side = normalize([y1 - y0, r0 - r1, 0]);
    parts.push(grid(columns, 1, (u, v) => {
      const s = Math.sin(u * Math.PI * 2);
      const c = Math.cos(u * Math.PI * 2);
      const r = r0 + (r1 - r0) * v;
      return {
        position: [r * s, y0 + (y1 - y0) * v, r * c],
        normal: [side[0] * s, side[1], side[0] * c]
      };
    }));
  }
  return join(...parts);
}

export function cylinder(bottom = 0.5, top = 0.5, height = 1, columns = 48) {
  const h = height / 2;
  return lathe([[0, -h], [bottom, -h], [top, h], [0, h]], columns);
}

export function torus(radius = 0.7, tube = 0.3, columns = 64, rows = 24) {
  return grid(columns, rows, (u, v) => {
    const around = u * Math.PI * 2;
    const ring = v * Math.PI * 2;
    const out = [Math.sin(around), 0, Math.cos(around)];
    const normal = [out[0] * Math.cos(ring), Math.sin(ring), out[2] * Math.cos(ring)];
    return { position: normal.map((n, i) => out[i] * radius + n * tube), normal };
  });
}
