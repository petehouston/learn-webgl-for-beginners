import { Forest } from './Forest.js';
import { createBuffer, createProgram, createTarget, createTexture } from './gl.js';
import { SIZE } from './island.js';
import { MIRROR, multiply } from './mat4.js';
import { createNoise, createRandom } from './noise.js';
import lightFragment from './shaders/light.frag?raw';
import screenVertex from './shaders/screen.vert?raw';
import skyFragment from './shaders/sky.frag?raw';
import waterFragment from './shaders/water.frag?raw';
import waterVertex from './shaders/water.vert?raw';
import { Terrain } from './Terrain.js';

const LIGHT = 1024;
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// A picture of noise that fits together at its edges
function createNoiseTexture(gl) {
  const size = 256;
  const noise = createNoise(createRandom(5));
  // The same place on both sides: mix the picture with a copy of itself
  const loop = (x, y, scale, layers) => {
    let sum = 0;
    let strength = 0.5;
    for (let i = 0; i < layers; i += 1) {
      const wide = scale * 2 ** i;
      const [px, py] = [(x / size) * wide, (y / size) * wide];
      const [u, v] = [x / size, y / size];
      sum += strength * ((noise(px, py) * (1 - u) + noise(px - wide, py) * u) * (1 - v)
        + (noise(px, py - wide) * (1 - u) + noise(px - wide, py - wide) * u) * v);
      strength *= 0.5;
    }
    return sum;
  };
  const values = Float32Array.from({ length: size * size },
    (_, i) => loop(i % size, Math.floor(i / size), 8, 5));
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    const [x, y] = [i % size, Math.floor(i / size)];
    const right = values[y * size + ((x + 1) % size)];
    const below = values[((y + 1) % size) * size + x];
    data.set([
      128 + (values[i] - right) * 700, 128 + (values[i] - below) * 700,
      128 + values[i] * 190, 128 + loop(x, y, 4, 3) * 210
    ].map((value) => Math.max(0, Math.min(255, value))), i * 4);
  }
  return createTexture(gl, 'color', size, size, data, { repeat: true, mipmaps: true });
}

// Everything that's drawn, in the right order
export class Scene {
  constructor(gl) {
    this.gl = gl;
    this.terrain = new Terrain(gl);
    this.forest = new Forest(gl);
    this.sky = createProgram(gl, screenVertex, skyFragment);
    this.water = createProgram(gl, waterVertex, waterFragment);
    this.light = createProgram(gl, screenVertex, lightFragment);
    this.noise = createNoiseTexture(gl);
    this.lightMap = createTarget(gl, LIGHT, LIGHT);
    this.quad = gl.createVertexArray();
    gl.bindVertexArray(this.quad);
    createBuffer(gl, 0, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2);
    this.tiles = 0;
    this.baked = null;
  }

  setWorld({ heights, info, trees }) {
    const { gl } = this;
    if (this.heights) [this.heights, this.info].forEach((texture) => gl.deleteTexture(texture));
    this.heights = createTexture(gl, 'height', SIZE, SIZE, heights);
    this.info = createTexture(gl, 'color', SIZE, SIZE, info, { mipmaps: true });
    this.terrain.setHeights(heights);
    this.forest.setTrees(trees);
    this.baked = null;
  }

  // Where is the sun at this hour? At night, the moon takes over
  setTime(hours) {
    const angle = ((hours - 6) / 12) * Math.PI;
    const sun = [Math.cos(angle) * 0.94, Math.sin(angle) * 0.86 - 0.04, 0.38];
    const length = Math.hypot(...sun);
    this.sun = sun.map((value) => value / length);
    const high = this.sun[1];
    if (high > -0.04) {
      const strong = smoothstep(-0.04, 0.12, high) * 3.1;
      const white = smoothstep(0, 0.4, high);
      this.lamp = this.sun;
      this.lampColor = [1, 0.42 + 0.53 * white, 0.16 + 0.7 * white].map((v) => v * strong);
    } else {
      const strong = smoothstep(-0.04, -0.2, high) * 0.3;
      this.lamp = [-0.523, 0.488, -0.698];
      this.lampColor = [0.65, 0.8, 1].map((value) => value * strong);
    }
  }

  // The shadows of the mountains. They only change when the sun has moved
  bakeLight(values) {
    const moved = this.baked
      ? Math.hypot(...this.lamp.map((value, i) => value - this.baked[i])) : Infinity;
    if (moved < 0.004) return;
    this.baked = [...this.lamp];
    this.lightMap.use();
    this.light(values);
    this.gl.disable(this.gl.DEPTH_TEST);
    this.drawQuad();
  }

  drawQuad() {
    this.gl.bindVertexArray(this.quad);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  resize(width, height) {
    if (this.width === width && this.height === height) return;
    Object.assign(this, { width, height });
    this.mirror?.delete();
    this.mirror = createTarget(this.gl, Math.ceil(width / 2), Math.ceil(height / 2), true);
  }

  draw({ eye, view, projection, time }) {
    const { gl, terrain } = this;
    const matrix = multiply(projection, view);
    const values = {
      eye, view, projection, matrix, time, sun: this.sun, lamp: this.lamp,
      lampColor: this.lampColor, heights: this.heights, noise: this.noise, info: this.info,
      light: this.lightMap.texture, tiles: this.tiles, mirrored: 0
    };
    gl.disable(gl.BLEND);
    this.bakeLight(values);
    terrain.choose(eye, matrix);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);

    // 1. The island upside down, at half the size
    this.mirror.use();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.frontFace(gl.CW);
    terrain.draw({ ...values, matrix: multiply(matrix, MIRROR), mirrored: 1, tiles: 0 });
    gl.frontFace(gl.CCW);

    // 2. The ground and the trees
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    terrain.draw(values);
    this.forest.draw(values);
    gl.disable(gl.CULL_FACE);

    // 3. The sky only where nothing else is, and the water on top
    gl.depthFunc(gl.LEQUAL);
    this.sky(values);
    this.drawQuad();
    gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.water({ ...values, mirror: this.mirror.texture });
    this.drawQuad();
  }
}
