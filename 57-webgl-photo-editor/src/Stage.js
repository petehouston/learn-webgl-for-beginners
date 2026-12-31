import { RATIOS } from './config.js';
import { finalSize, turnedSize } from './geometry.js';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Where is the picture on the screen? And what do the fingers do there?
export class Stage {
  constructor(app) {
    this.app = app;
    this.canvas = document.querySelector('#canvas');
    this.box = document.querySelector('#crop');
    this.line = document.querySelector('#split');
    this.ring = document.querySelector('#ring');
    this.zoom = 1;
    this.pan = [0, 0];
    this.ratio = 0;
    this.split = 0;
    this.pointers = new Map();
    const { canvas } = this;
    canvas.addEventListener('pointerdown', (event) => this.down(event));
    canvas.addEventListener('pointermove', (event) => this.move(event));
    for (const name of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(name, (event) => this.up(event));
    }
    canvas.addEventListener('pointerleave', () => { this.ring.hidden = true; });
    canvas.addEventListener('dblclick', () => app.mode !== 'brush' && this.fit());
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoomAt(event.clientX, event.clientY, Math.exp(-event.deltaY * 0.0015));
    }, { passive: false });
    this.drag(this.box, (event) => this.cropDrag(event));
    this.drag(this.line, () => (event) => {
      const { left, width } = this.place();
      this.split = clamp((event.clientX - left) / width, 0, 1);
    });
    new ResizeObserver(() => app.redraw()).observe(canvas);
  }

  // Calls start(event), and what it returns for each move after it
  drag(element, start) {
    element.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      element.setPointerCapture(event.pointerId);
      const move = start(event);
      const onMove = (next) => {
        move(next);
        this.app.redraw();
      };
      element.addEventListener('pointermove', onMove);
      element.addEventListener('lostpointercapture', () => {
        element.removeEventListener('pointermove', onMove);
        this.app.commit();
      }, { once: true });
    });
  }

  fit() {
    this.zoom = 1;
    this.pan = [0, 0];
    this.app.redraw();
  }

  // The rectangle of the picture in the window, in CSS pixels
  place() {
    const { app, canvas } = this;
    const frame = canvas.getBoundingClientRect();
    const whole = app.mode === 'crop';
    const [w, h] = whole ? turnedSize(app.photo, app.edit) : finalSize(app.photo, app.edit);
    const margin = whole ? 48 : 24;
    const scale = Math.min((frame.width - margin) / w, (frame.height - margin) / h) * this.zoom;
    const [width, height] = [w * scale, h * scale];
    const left = frame.left + (frame.width - width) / 2 + this.pan[0];
    const top = frame.top + (frame.height - height) / 2 + this.pan[1];
    return { left, top, width, height, frame };
  }

  // The same rectangle for the vertex shader, from -1 to 1
  area() {
    const { left, top, width, height, frame } = this.place();
    return [
      ((left - frame.left) / frame.width) * 2 - 1,
      1 - ((top - frame.top) / frame.height) * 2,
      (width / frame.width) * 2,
      (-height / frame.height) * 2
    ];
  }

  zoomAt(x, y, factor) {
    const before = this.place();
    const next = clamp(this.zoom * factor, 1, 20);
    const real = next / this.zoom;
    const middle = [before.left + before.width / 2, before.top + before.height / 2];
    this.pan[0] += (x - middle[0]) * (1 - real);
    this.pan[1] += (y - middle[1]) * (1 - real);
    this.zoom = next;
    if (next === 1) this.pan = [0, 0];
    this.app.redraw();
  }

  down(event) {
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (this.pointers.size > 1) this.app.cancelStroke();
    else if (this.app.mode === 'brush' && !event.altKey) {
      this.app.beginStroke(this.at(event), this.place().width);
    }
  }

  move(event) {
    const { app, pointers } = this;
    this.showRing(event);
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const now = [event.clientX, event.clientY];
    pointers.set(event.pointerId, now);
    if (app.stroke) {
      app.continueStroke(this.at(event));
      return;
    }
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== event.pointerId)[1];
      const far = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]);
      this.zoomAt((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, far(now) / far(last));
    }
    if (this.zoom > 1) {
      this.pan[0] += (now[0] - last[0]) / pointers.size;
      this.pan[1] += (now[1] - last[1]) / pointers.size;
      app.redraw();
    }
  }

  up(event) {
    this.pointers.delete(event.pointerId);
    this.app.endStroke();
  }

  at({ clientX, clientY }) {
    const { left, top, width, height } = this.place();
    return [(clientX - left) / width, (clientY - top) / height];
  }

  showRing({ clientX, clientY }) {
    this.ring.hidden = this.app.mode !== 'brush';
    const size = this.app.brush.size;
    this.ring.style.cssText = `width:${size}px;height:${size}px;`
      + `transform:translate(${clientX - size / 2}px,${clientY - size / 2}px)`;
  }

  // Dragging a corner changes the size, dragging the middle moves the frame
  cropDrag(event) {
    const { edit, photo } = this.app;
    const corner = event.target.dataset.corner;
    const [x, y, w, h] = edit.crop;
    const from = this.at(event);
    if (!corner) {
      return (next) => {
        const [u, v] = this.at(next);
        edit.crop[0] = clamp(x + u - from[0], 0, 1 - w);
        edit.crop[1] = clamp(y + v - from[1], 0, 1 - h);
      };
    }
    const right = corner.includes('right');
    const bottom = corner.includes('bottom');
    const fixed = [right ? x : x + w, bottom ? y : y + h];       // the opposite corner
    const [pw, ph] = turnedSize(photo, edit);
    return (next) => {
      const [u, v] = this.at(next).map((value) => clamp(value, 0, 1));
      let width = Math.max(0.05, right ? u - fixed[0] : fixed[0] - u);
      let height = Math.max(0.05, bottom ? v - fixed[1] : fixed[1] - v);
      if (this.ratio) {
        const shape = (this.ratio * ph) / pw;
        width = Math.min(width, height * shape);
        height = width / shape;
      }
      edit.crop = [
        right ? fixed[0] : fixed[0] - width, bottom ? fixed[1] : fixed[1] - height, width, height
      ];
    };
  }

  // The largest frame of this shape around the middle of the current one
  setRatio(name) {
    const { edit, photo } = this.app;
    this.ratio = RATIOS[name];
    if (!this.ratio) return;
    const [pw, ph] = turnedSize(photo, edit);
    const shape = (this.ratio * ph) / pw;
    const [width, height] = shape > 1 ? [1, 1 / shape] : [shape, 1];
    const [x, y, w, h] = edit.crop;
    edit.crop = [
      clamp(x + w / 2 - width / 2, 0, 1 - width), clamp(y + h / 2 - height / 2, 0, 1 - height),
      width, height
    ];
  }

  update() {
    const { app, box, line } = this;
    const { left, top, width, height, frame } = this.place();
    const [x0, y0] = [left - frame.left, top - frame.top];
    const crop = app.mode === 'crop';
    box.hidden = !crop;
    line.hidden = crop || !app.comparing;
    if (crop) {
      const [x, y, w, h] = app.edit.crop;
      box.style.cssText = `left:${x0 + x * width}px;top:${y0 + y * height}px;`
        + `width:${w * width}px;height:${h * height}px`;
    }
    line.style.cssText = `left:${x0 + this.split * width}px;top:${y0}px;height:${height}px`;
  }
}
