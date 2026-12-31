import { cross, dot, normalize } from './geo.js';

export function multiply(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      for (let i = 0; i < 4; i += 1) out[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i];
    }
  }
  return out;
}

// shift moves the picture to the side, to make room for the panel
export function perspective(fov, aspect, near, far, shift = [0, 0]) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    -shift[0], -shift[1], (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0
  ]);
}

export function lookAt(eye, target, up) {
  const back = normalize(eye.map((value, i) => value - target[i]));
  const right = normalize(cross(up, back));
  const top = cross(back, right);
  return new Float32Array([
    right[0], top[0], back[0], 0,
    right[1], top[1], back[1], 0,
    right[2], top[2], back[2], 0,
    -dot(right, eye), -dot(top, eye), -dot(back, eye), 1
  ]);
}

export function project(m, [x, y, z]) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [
    (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
    (m[1] * x + m[5] * y + m[9] * z + m[13]) / w
  ];
}
