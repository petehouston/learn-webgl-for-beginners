import { inverse, multiply, transformPoint } from './mat4.js';
import { dot, normalize, subtract } from './vec3.js';

// The line from the eye through a point of the canvas
export function createRay(canvas, projection, view, x, y) {
  const back = inverse(multiply(projection, view));
  const px = (x / canvas.clientWidth) * 2 - 1;
  const py = 1 - (y / canvas.clientHeight) * 2;
  const near = transformPoint(back, [px, py, -1]);
  const far = transformPoint(back, [px, py, 1]);
  return { origin: near, direction: normalize(subtract(far, near)) };
}

// The distance to a ball, or null
export function hitSphere({ origin, direction }, center, radius) {
  const way = subtract(center, origin);
  const along = dot(way, direction);
  const off = dot(way, way) - along * along;              // squared distance to the line
  if (off > radius * radius) return null;
  const half = Math.sqrt(radius * radius - off);
  const distance = along - half > 0 ? along - half : along + half;
  return distance > 0 ? { distance } : null;
}

// The distance to a box, and the side that was hit
export function hitBox({ origin, direction }, min, max) {
  let enter = -Infinity;
  let leave = Infinity;
  let normal = null;
  for (let axis = 0; axis < 3; axis += 1) {
    let a = (min[axis] - origin[axis]) / direction[axis];
    let b = (max[axis] - origin[axis]) / direction[axis];
    if (a > b) [a, b] = [b, a];
    if (a > enter) {
      enter = a;
      normal = [0, 0, 0];
      normal[axis] = -Math.sign(direction[axis]);
    }
    leave = Math.min(leave, b);
  }
  return enter <= leave && enter > 0 ? { distance: enter, normal } : null;
}
