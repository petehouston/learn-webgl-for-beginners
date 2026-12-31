import { perspective } from '/lib/projection.js';
import { transformPoint } from '/lib/mat4.js';

for (const near of [0.001, 0.1, 1]) {
  const matrix = perspective(50, 1, near, 1000);
  const depth = (distance) => transformPoint(matrix, [0, 0, -distance])[2] * 0.5 + 0.5;
  const used = [2, 10, 100].map((d) => `${d} m: ${(depth(d) * 100).toFixed(2)}%`);
  console.log(`near ${near}:`, used.join('   '));
}
