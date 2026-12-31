// The same seed always gives the same numbers
export function createRandom(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A word like "coral" becomes a number
export function toSeed(text) {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return hash >>> 0;
}

// Gradient noise: soft hills between -1 and 1, one per unit
export function createNoise(random) {
  const table = Uint8Array.from({ length: 512 }, () => random() * 256);
  const gx = Float32Array.from({ length: 256 }, (_, i) => Math.cos((i / 256) * Math.PI * 2));
  const gy = Float32Array.from({ length: 256 }, (_, i) => Math.sin((i / 256) * Math.PI * 2));
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const corner = (cx, cy) => {
      const i = table[table[(ix + cx) & 255] + ((iy + cy) & 255)];
      return gx[i] * (fx - cx) + gy[i] * (fy - cy);
    };
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const top = corner(0, 0) + (corner(1, 0) - corner(0, 0)) * u;
    const bottom = corner(0, 1) + (corner(1, 1) - corner(0, 1)) * u;
    return (top + (bottom - top) * v) * 1.5;
  };
}

// Several layers of noise. Each one is twice as fine and half as strong
export function fbm(noise, x, y, layers) {
  let sum = 0;
  let strength = 0.5;
  for (let i = 0; i < layers; i += 1) {
    sum += noise(x, y) * strength;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.2;
    strength *= 0.5;
  }
  return sum;
}

// The same with sharp edges at the top: mountain ridges
export function ridges(noise, x, y, layers) {
  let sum = 0;
  let strength = 0.5;
  let before = 1;
  for (let i = 0; i < layers; i += 1) {
    const value = (1 - Math.abs(noise(x, y))) ** 2 * before;
    sum += value * strength;
    before = value;
    x = x * 2.03 + 31.7;
    y = y * 2.03 + 11.9;
    strength *= 0.5;
  }
  return sum;
}
