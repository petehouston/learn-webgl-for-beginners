import { add, dot, normalize, scale, subtract } from './vec3.js';

export function createTangents({ position, normal, uv, indices }) {
  const sums = Array.from({ length: position.length / 3 }, () => [0, 0, 0]);
  const point = (i) => position.slice(i * 3, i * 3 + 3);
  const coordinate = (i) => uv.slice(i * 2, i * 2 + 2);

  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3);
    const e1 = subtract(point(b), point(a));
    const e2 = subtract(point(c), point(a));
    const [ua, va] = coordinate(a);
    const [ub, vb] = coordinate(b);
    const [uc, vc] = coordinate(c);
    const area = (ub - ua) * (vc - va) - (uc - ua) * (vb - va);
    if (area === 0) continue;
    const t = scale(subtract(scale(e1, vc - va), scale(e2, vb - va)), 1 / area);
    for (const corner of [a, b, c]) sums[corner] = add(sums[corner], t);
  }

  return sums.flatMap((sum, i) => {
    const n = normal.slice(i * 3, i * 3 + 3);
    return normalize(subtract(sum, scale(n, dot(n, sum))));      // at a right angle to n
  });
}
