export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export const translation = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];

export const scaling = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];

export function rotationX(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
}

export function rotationY(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
}

export function rotationZ(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

// multiply(a, b, c) applies c first, then b, then a
export const multiply = (...matrices) => matrices.reduce((a, b) => {
  const result = [];
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0;
      for (let i = 0; i < 4; i += 1) sum += a[i * 4 + row] * b[column * 4 + i];
      result.push(sum);
    }
  }
  return result;
});

export function transpose(m) {
  return m.map((_, i) => m[(i % 4) * 4 + Math.floor(i / 4)]);
}

// The matrix that undoes m
export function inverse(m) {
  const a = Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 8 }, (_, i) => (i < 4 ? m[i * 4 + row] : i - 4 === row ? 1 : 0)));

  for (let i = 0; i < 4; i += 1) {
    let best = i;
    for (let row = i + 1; row < 4; row += 1) {
      if (Math.abs(a[row][i]) > Math.abs(a[best][i])) best = row;
    }
    [a[i], a[best]] = [a[best], a[i]];
    const pivot = a[i][i];
    if (Math.abs(pivot) < 1e-12) throw new Error('This matrix cannot be undone');
    a[i] = a[i].map((v) => v / pivot);
    for (let row = 0; row < 4; row += 1) {
      if (row === i) continue;
      const factor = a[row][i];
      a[row] = a[row].map((v, k) => v - factor * a[i][k]);
    }
  }
  return m.map((_, i) => a[i % 4][4 + Math.floor(i / 4)]);
}

// Sends a point through a matrix, with the divide by w at the end
export function transformPoint(m, [x, y, z = 0]) {
  const at = (row) => m[row] * x + m[4 + row] * y + m[8 + row] * z + m[12 + row];
  const w = at(3);
  return [at(0) / w, at(1) / w, at(2) / w];
}
