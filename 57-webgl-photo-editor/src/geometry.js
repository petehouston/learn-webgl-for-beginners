// Matrices with 3 x 3 numbers, column by column, for points in the plane
const multiply = (a, b) => {
  const out = new Float32Array(9);
  for (let c = 0; c < 3; c += 1) {
    for (let r = 0; r < 3; r += 1) {
      out[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
    }
  }
  return out;
};
const move = (x, y) => [1, 0, 0, 0, 1, 0, x, y, 1];
const scale = (x, y) => [x, 0, 0, 0, y, 0, 0, 0, 1];
const rotate = (a) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

// The size of the photo after the quarter turns
export function turnedSize({ width, height }, { turns }) {
  return turns % 2 ? [height, width] : [width, height];
}

// The size of the finished picture in pixels
export function finalSize(photo, edit) {
  const [w, h] = turnedSize(photo, edit);
  return [Math.max(1, Math.round(w * edit.crop[2])), Math.max(1, Math.round(h * edit.crop[3]))];
}

// From a place in the finished picture (0 to 1) to a place in the photo (0 to 1)
export function toPhoto(photo, edit) {
  const [w, h] = turnedSize(photo, edit);
  const angle = (edit.angle * Math.PI) / 180;
  // Zoom in just enough that no empty corner can be seen
  const grow = Math.cos(angle) + Math.abs(Math.sin(angle)) * Math.max(w / h, h / w);
  const [x, y, cw, ch] = edit.crop;
  return [
    move(0.5, 0.5),
    scale((edit.flip ? -1 : 1) / photo.width, 1 / photo.height),
    rotate((-edit.turns * Math.PI) / 2),
    rotate(-angle),
    scale(1 / grow, 1 / grow),
    scale(w, h),
    move(-0.5, -0.5),
    move(x, y),
    scale(cw, ch)
  ].reduce(multiply);
}

export const apply = (m, [x, y]) => [
  m[0] * x + m[3] * y + m[6],
  m[1] * x + m[4] * y + m[7]
];
