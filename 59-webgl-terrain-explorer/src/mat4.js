export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]
];
export const normalize = (a) => {
  const length = Math.hypot(...a) || 1;
  return a.map((value) => value / length);
};

export function multiply(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      for (let i = 0; i < 4; i += 1) out[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i];
    }
  }
  return out;
}

export function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0
  ]);
}

// A camera at this place that looks in this direction
export function lookAlong(eye, way) {
  const back = way.map((value) => -value);
  const right = normalize(cross([0, 1, 0], back));
  const up = cross(back, right);
  return new Float32Array([
    right[0], up[0], back[0], 0,
    right[1], up[1], back[1], 0,
    right[2], up[2], back[2], 0,
    -dot(right, eye), -dot(up, eye), -dot(back, eye), 1
  ]);
}

// Everything upside down, for the reflection in the water
export const MIRROR = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

// The six sides of what the camera sees, as [a, b, c, d]. Inside, all distances are positive
export function planes(m) {
  const row = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]];
  const w = row(3);
  return [0, 1, 2].flatMap((i) => [1, -1].map((sign) => row(i).map((v, k) => w[k] + v * sign)));
}

export function boxVisible(sides, low, high) {
  return sides.every(([a, b, c, d]) =>
    a * (a > 0 ? high[0] : low[0]) + b * (b > 0 ? high[1] : low[1])
      + c * (c > 0 ? high[2] : low[2]) + d > 0);
}
