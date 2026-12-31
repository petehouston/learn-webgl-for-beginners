import { cross, normalize } from './mat4.js';

// Builds simple shapes out of triangles: place, direction, color and glow
class Shape {
  positions = [];
  directions = [];
  paints = [];

  quad(a, b, c, d, paint) {
    const n = normalize(cross(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i])));
    for (const point of [a, b, c, a, c, d]) {
      this.positions.push(...point);
      this.directions.push(...n);
      this.paints.push(...paint);
    }
    return this;
  }

  box([x, y, z], [w, h, d], paint) {
    const p = (i, j, k) => [x + (i * w) / 2, y + (j * h) / 2, z + (k * d) / 2];
    this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), paint);
    this.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), paint);
    this.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), paint);
    this.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), paint);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), paint);
    return this.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), paint);
  }

  // Turns a line around the y axis, like on a potter's wheel. outline: [radius, height]
  turned(outline, paint, sides = 16, [x, z] = [0, 0]) {
    for (let i = 0; i < sides; i += 1) {
      const [a, b] = [i, i + 1].map((k) => (k / sides) * Math.PI * 2);
      for (let k = 0; k < outline.length - 1; k += 1) {
        const at = (angle, [r, y]) => [x + Math.cos(angle) * r, y, z + Math.sin(angle) * r];
        const [low, high] = [outline[k], outline[k + 1]];
        const tilt = (angle) => normalize([
          Math.cos(angle) * (high[1] - low[1]), low[0] - high[0], Math.sin(angle) * (high[1] - low[1])
        ]);
        for (const [angle, point] of [[a, low], [b, high], [b, low], [a, low], [a, high], [b, high]]) {
          this.positions.push(...at(angle, point));
          this.directions.push(...tilt(angle));
          this.paints.push(...paint);
        }
      }
    }
    return this;
  }

  ring([x, y, z], radius, thick, paint) {
    const at = (a, b) => {
      const r = radius + Math.cos(b) * thick;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + Math.sin(b) * thick];
    };
    const step = Math.PI * 2;
    for (let i = 0; i < 20; i += 1) {
      for (let k = 0; k < 8; k += 1) {
        const [a, b] = [i, i + 1].map((v) => (v / 20) * step);
        const [c, d] = [k, k + 1].map((v) => (v / 8) * step);
        this.quad(at(a, c), at(b, c), at(b, d), at(a, d), paint);
      }
    }
    return this;
  }

  get lists() {
    return [[this.positions, 3], [this.directions, 3], [this.paints, 4]];
  }
}

const GOLD = [1, 0.68, 0.18, 0.55];
const IRON = [0.09, 0.085, 0.08, 0];
const BRASS = [0.5, 0.32, 0.12, 0];
const WOOD = [0.16, 0.09, 0.045, 0];

export const key = () => new Shape()
  .ring([0, 0.17, 0], 0.09, 0.024, GOLD)
  .box([0, -0.06, 0], [0.036, 0.3, 0.036], GOLD)
  .box([0.05, -0.18, 0], [0.09, 0.034, 0.03], GOLD)
  .box([0.04, -0.12, 0], [0.07, 0.03, 0.03], GOLD);

export const bottle = () => new Shape()
  .turned([[0, 0], [0.09, 0.01], [0.1, 0.06], [0.1, 0.2], [0.035, 0.27], [0.035, 0.34], [0, 0.34]],
    [1, 0.5, 0.12, 0.35], 12)
  .turned([[0.042, 0.33], [0.042, 0.39], [0, 0.39]], WOOD, 10);

export const torch = () => new Shape()
  .box([0, 0, 0], [0.05, 0.5, 0.05], WOOD)
  .box([0, 0.24, 0], [0.12, 0.1, 0.12], IRON)
  .box([0, 0, -0.12], [0.06, 0.06, 0.2], IRON);

// The lantern in our hand
export const lantern = () => new Shape()
  .turned([[0, 0], [0.1, 0], [0.1, 0.035], [0.075, 0.05]], BRASS, 12)
  .turned([[0.05, 0.05], [0.06, 0.12], [0.05, 0.2]], [1, 0.5, 0.14, 2.4], 12)
  .turned([[0.09, 0.2], [0.085, 0.23], [0.03, 0.28], [0, 0.285]], BRASS, 12)
  .box([0.08, 0.125, 0], [0.012, 0.16, 0.012], IRON)
  .box([-0.08, 0.125, 0], [0.012, 0.16, 0.012], IRON)
  .box([0, 0.125, 0.08], [0.012, 0.16, 0.012], IRON)
  .box([0, 0.125, -0.08], [0.012, 0.16, 0.012], IRON)
  .ring([0, 0.31, 0], 0.045, 0.007, IRON);

export function gate(width, height) {
  const shape = new Shape();
  for (let i = 0; i < 7; i += 1) {
    const x = ((i + 0.5) / 7 - 0.5) * width;
    shape.box([x, height / 2, 0], [0.07, height, 0.07], IRON);
    shape.box([x, 0.04, 0], [0.035, 0.12, 0.035], IRON);
  }
  for (const y of [0.5, 1.4, 2.3]) shape.box([0, y, 0], [width, 0.08, 0.05], IRON);
  return shape.box([0, 1.4, 0.05], [0.3, 0.36, 0.08], [1, 0.68, 0.18, 0.25]);
}

// A stone frame with a bright light in it: the way out
export const portal = (width) => new Shape()
  .quad([-width / 2, 0, 0], [width / 2, 0, 0], [width / 2, 2.7, 0], [-width / 2, 2.7, 0],
    [0.2, 0.5, 0.9, 1.5]);

export const ghost = () => new Shape().turned([
  [0.5, 0], [0.42, 0.35], [0.33, 0.75], [0.34, 1.1], [0.27, 1.28], [0.24, 1.4], [0.25, 1.52],
  [0.22, 1.66], [0.13, 1.78], [0, 1.83]
], [1, 1, 1, 0], 22);
