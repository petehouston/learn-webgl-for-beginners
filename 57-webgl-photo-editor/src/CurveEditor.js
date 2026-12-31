import { sampleCurve } from './curve.js';

const NEAR = 0.06;

// A small field in which the curve can be bent. Double click removes a point
export class CurveEditor {
  constructor(canvas, { change, done }) {
    this.canvas = canvas;
    this.pen = canvas.getContext('2d');
    this.points = [[0, 0], [1, 1]];
    this.active = -1;
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      const [x, y] = this.at(event);
      this.active = this.points.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < NEAR);
      if (this.active < 0) {
        this.points.push([x, y]);
        this.points.sort((a, b) => a[0] - b[0]);
        this.active = this.points.findIndex((p) => p[0] === x);
      }
      change(this.points);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (this.active < 0) return;
      const [x, y] = this.at(event);
      const before = this.points[this.active - 1]?.[0] ?? -0.02;
      const after = this.points[this.active + 1]?.[0] ?? 1.02;
      this.points[this.active] = [Math.max(before + 0.02, Math.min(after - 0.02, x)), y];
      change(this.points);
    });
    canvas.addEventListener('lostpointercapture', () => {
      this.active = -1;
      done();
    });
    canvas.addEventListener('dblclick', (event) => {
      const [x, y] = this.at(event);
      const i = this.points.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < NEAR);
      if (i <= 0 || i === this.points.length - 1) return;
      this.points.splice(i, 1);
      change(this.points);
      done();
    });
  }

  at(event) {
    const { left, top, width, height } = this.canvas.getBoundingClientRect();
    const fit = (value) => Math.max(0, Math.min(1, value));
    return [fit((event.clientX - left) / width), fit(1 - (event.clientY - top) / height)];
  }

  draw(points, histogram) {
    this.points = points;
    const { pen, canvas: { width: w, height: h } } = this;
    pen.clearRect(0, 0, w, h);
    if (histogram) {
      const top = Math.max(...histogram.map((list) => list.toSorted((a, b) => b - a)[2]));
      pen.globalCompositeOperation = 'lighter';
      histogram.forEach((list, c) => {
        pen.fillStyle = ['#7a2f2f', '#2f6b3a', '#2f4a86'][c];
        pen.beginPath();
        pen.moveTo(0, h);
        list.forEach((value, i) => pen.lineTo((i / 63) * w, h - Math.min(1, value / top) * h * 0.85));
        pen.lineTo(w, h);
        pen.fill();
      });
      pen.globalCompositeOperation = 'source-over';
    }
    pen.strokeStyle = '#ffffff22';
    pen.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      pen.strokeRect((w * i) / 4, -5, 0, h + 10);
      pen.strokeRect(-5, (h * i) / 4, w + 10, 0);
    }
    pen.strokeStyle = '#ffb454';
    pen.lineWidth = 4;
    pen.beginPath();
    sampleCurve(points, 128).forEach((y, i) => pen.lineTo((i / 127) * w, h - y * h));
    pen.stroke();
    pen.fillStyle = '#fff';
    for (const [x, y] of points) {
      pen.beginPath();
      pen.arc(x * w, h - y * h, 9, 0, 7);
      pen.fill();
    }
  }
}
