import { LOOKS, BRUSHES, KEYS } from './config.js';
import { sampleCurve } from './curve.js';
import { finalSize, toPhoto } from './geometry.js';
import { createProgram, createTarget, createTexture } from './gl.js';
import blurCode from './shaders/blur.frag?raw';
import brushCode from './shaders/brush.frag?raw';
import developCode from './shaders/develop.frag?raw';
import vertexCode from './shaders/picture.vert?raw';

const EVERYTHING = [-1, -1, 2, 2];
const color = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const fitInto = (width, height, most) => {
  const scale = Math.min(1, most / Math.max(width, height));
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
};

export class Pipeline {
  constructor(gl) {
    this.gl = gl;
    this.blur = createProgram(gl, vertexCode, blurCode);
    this.brush = createProgram(gl, vertexCode, brushCode);
    this.develop = createProgram(gl, vertexCode, developCode);
    this.curve = createTexture(gl, 256, 1);
    this.largest = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    gl.bindVertexArray(gl.createVertexArray());          // no buffers, but WebGL wants one
  }

  // Copies a photo to the graphics card and prepares a blurred version
  setPhoto(bitmap) {
    const { gl } = this;
    for (const old of [this.soft, this.mask]) old?.delete();
    gl.deleteTexture(this.photo?.texture ?? null);
    const { width, height } = bitmap;
    this.photo = { width, height, texture: createTexture(gl, width, height, bitmap) };
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    const [w, h] = fitInto(width, height, 480);
    const half = createTarget(gl, w, h);
    this.soft = createTarget(gl, w, h);
    this.pass(this.blur, half, { picture: this.photo.texture, way: [1 / w, 0] });
    this.pass(this.blur, this.soft, { picture: half.texture, way: [0, 1 / h] });
    half.delete();
    this.mask = createTarget(gl, ...fitInto(width, height, 1024));
    this.paintAll([]);
  }

  pass(program, target, values, area = EVERYTHING) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
    gl.viewport(0, 0, target?.width ?? gl.canvas.width, target?.height ?? gl.canvas.height);
    program({ area, ...values });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  paintAll(strokes) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mask.frame);
    gl.clearColor(128 / 255, 128 / 255, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const stroke of strokes) this.paint(stroke);
  }

  // Stamps a soft dot at each point of the stroke, beginning with number `from`
  paint({ brush, radius, strength, points }, from = 0) {
    const { gl, photo } = this;
    const { channel, value } = BRUSHES[brush];
    const erase = channel < 0;
    const goal = erase ? [128 / 255, 128 / 255, 0, 1] : [value, value, value, 1];
    const [w, h] = [radius * 2, (radius * 2 * photo.width) / photo.height];
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(erase || channel === 0, erase || channel === 1, erase || channel === 2, false);
    for (const [x, y] of points.slice(from)) {
      const area = [(x - w / 2) * 2 - 1, (y - h / 2) * 2 - 1, w * 2, h * 2];
      this.pass(this.brush, this.mask, { value: goal, strength: strength * 0.3 }, area);
    }
    gl.colorMask(true, true, true, true);
    gl.disable(gl.BLEND);
  }

  setCurve(points) {
    const { gl } = this;
    const bytes = new Uint8Array(256 * 4);
    sampleCurve(points).forEach((value, i) => {
      bytes.fill(Math.round(value * 255), i * 4, i * 4 + 4);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.curve);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }

  // Draws the finished picture into a target, or into the canvas
  draw(edit, { target = null, area = EVERYTHING, size, split = 0 }) {
    const look = LOOKS[edit.look];
    const values = {};
    for (const key of KEYS) {
      values[key] = edit.sliders[key] + (look.sliders[key] ?? 0) * edit.strength;
    }
    values.saturation = values.color;
    const mix = (hex) => color(hex).map((value) => 0.5 + (value - 128 / 255) * edit.strength);
    this.pass(this.develop, target, {
      ...values,
      photo: this.photo.texture,
      soft: this.soft.texture,
      mask: this.mask.texture,
      curve: this.curve,
      toPhoto: toPhoto(this.photo, edit),
      lookShadows: mix(look.shadows),
      lookLights: mix(look.lights),
      gray: look.gray * edit.strength,
      size,
      split
    }, area);
  }

  // Draws into memory and returns the pixels
  read(edit, width, height) {
    const { gl } = this;
    const target = createTarget(gl, width, height);
    this.draw(edit, { target, size: [width, height] });
    const pixels = new ImageData(width, height);
    const bytes = new Uint8Array(pixels.data.buffer);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    target.delete();
    return pixels;
  }

  histogram(edit) {
    const { data } = this.read(edit, 128, 96);
    const counts = [0, 1, 2].map(() => new Float32Array(64));
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c += 1) counts[c][data[i + c] >> 2] += 1;
    }
    return counts;
  }

  async save(edit, { type, most }) {
    const [width, height] = fitInto(...finalSize(this.photo, edit), Math.min(most, this.largest));
    const paper = new OffscreenCanvas(width, height);
    paper.getContext('2d').putImageData(this.read(edit, width, height), 0, 0);
    return paper.convertToBlob({ type, quality: 0.92 });
  }
}
