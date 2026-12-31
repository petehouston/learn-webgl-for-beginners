import { cross, dot, normalize, subtract } from './vec3.js';

// A view matrix for a camera at `eye` that looks at `target`
export function lookAt(eye, target, up = [0, 1, 0]) {
  const back = normalize(subtract(eye, target));
  const right = normalize(cross(up, back));
  const top = cross(back, right);
  return [
    right[0], top[0], back[0], 0,
    right[1], top[1], back[1], 0,
    right[2], top[2], back[2], 0,
    -dot(right, eye), -dot(top, eye), -dot(back, eye), 1
  ];
}
