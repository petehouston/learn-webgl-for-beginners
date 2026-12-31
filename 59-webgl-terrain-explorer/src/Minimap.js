import { SIZE, WORLD } from './island.js';

// A small map. It's drawn once, and only the arrow moves
export class Minimap {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.picture = document.createElement('canvas');
    this.picture.width = this.picture.height = 256;
  }

  setWorld({ heights, info, peaks }) {
    const context = this.picture.getContext('2d');
    const image = context.createImageData(256, 256);
    const skip = SIZE / 256;
    for (let i = 0; i < 256 * 256; i += 1) {
      const from = Math.floor(i / 256) * skip * SIZE + (i % 256) * skip;
      const height = heights[from];
      const [nx, nz, water, forest] = info.subarray(from * 4, from * 4 + 4);
      const light = 0.95 + ((128 - nx) * 0.7 + (128 - nz) * 0.5) / 150;
      let color = [118 + height * 0.05, 138 + height * 0.03, 84 + height * 0.05];
      if (forest > 90) color = [66, 98, 60];
      if (height > 760) color = [236, 240, 245];
      color = color.map((value) => value * light);
      if (water > 110) color = [84, 146, 186];
      if (height < 0) color = [44 + height * 0.3, 92 + height * 0.6, 128 + height * 0.6];
      image.data.set([...color, 255], i * 4);
    }
    context.putImageData(image, 0, 0);
    this.peaks = peaks;
  }

  draw(place, yaw, reached) {
    const { canvas, context } = this;
    const size = canvas.width;
    const at = (value) => (value / WORLD + 0.5) * size;
    context.drawImage(this.picture, 0, 0, size, size);
    context.lineWidth = 3;
    context.strokeStyle = '#0009';
    for (const peak of this.peaks) {
      const [x, y] = [at(peak.x), at(peak.z)];
      context.beginPath();
      context.moveTo(x, y - 9);
      context.lineTo(x + 8, y + 6);
      context.lineTo(x - 8, y + 6);
      context.closePath();
      context.stroke();
      context.fillStyle = reached.has(peak.name) ? '#ffc94d' : '#fff';
      context.fill();
    }
    context.save();
    context.translate(at(place[0]), at(place[2]));
    context.rotate(-yaw);
    context.beginPath();
    context.moveTo(0, -15);
    context.lineTo(10, 12);
    context.lineTo(0, 6);
    context.lineTo(-10, 12);
    context.closePath();
    context.fillStyle = '#ff5a3c';
    context.stroke();
    context.fill();
    context.restore();
  }

  // From a click to a place in the world
  toWorld(event) {
    const box = this.canvas.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width - 0.5) * WORLD,
      ((event.clientY - box.top) / box.height - 0.5) * WORLD
    ];
  }
}
