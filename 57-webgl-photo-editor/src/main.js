import { createEdit } from './config.js';
import { apply, finalSize, toPhoto } from './geometry.js';
import { History } from './History.js';
import { Pipeline } from './Pipeline.js';
import { Stage } from './Stage.js';
import { UI } from './ui.js';

const FULL = [0, 0, 1, 1];

class App {
  constructor() {
    this.canvas = document.querySelector('#canvas');
    const gl = this.canvas.getContext('webgl2', { antialias: false });
    if (!gl) {
      document.body.classList.add('fallback');
      throw new Error('WebGL 2 is missing');
    }
    this.edit = createEdit();
    this.history = new History(this.edit);
    this.mode = 'adjust';
    this.comparing = false;
    this.brush = { kind: 'lighten', size: 90, strength: 0.5 };
    this.photo = { width: 3, height: 2 };
    this.gl = gl;
    this.pipeline = new Pipeline(gl);
    this.stage = new Stage(this);
    this.ui = new UI(this);
    this.listen();
    this.canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.pipeline = new Pipeline(gl);
      this.pipeline.setPhoto(this.bitmap);
      this.pipeline.paintAll(this.edit.strokes);
      this.redraw();
    });
  }

  listen() {
    const input = document.querySelector('#file');
    input.addEventListener('change', () => this.open(input.files[0]));
    addEventListener('dragover', (event) => event.preventDefault());
    addEventListener('drop', (event) => {
      event.preventDefault();
      this.open(event.dataTransfer.files[0]);
    });
    addEventListener('paste', (event) => this.open(event.clipboardData.files[0]));
    addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redo();
        else this.undo();
      } else if (key === '[' || key === ']') {
        const size = this.brush.size * (key === ']' ? 1.15 : 1 / 1.15);
        this.brush.size = Math.round(Math.max(10, Math.min(300, size)));
        this.ui.sliders.get('size')(this.brush.size);
      } else if (key === '0' && !event.ctrlKey && !event.metaKey) this.stage.fit();
    });
  }

  async openAddress(url, name) {
    const response = await fetch(url);
    await this.open(new File([await response.blob()], name));
  }

  async open(file) {
    if (!file) return;
    try {
      let bitmap = await createImageBitmap(file);
      const scale = this.pipeline.largest / Math.max(bitmap.width, bitmap.height);
      if (scale < 1) {
        bitmap = await createImageBitmap(bitmap, {
          resizeWidth: Math.round(bitmap.width * scale),
          resizeHeight: Math.round(bitmap.height * scale)
        });
      }
      this.bitmap = bitmap;
    } catch {
      this.ui.say("This file isn't a picture that the browser can read.");
      return;
    }
    this.name = file.name.replace(/\.\w+$/, '');
    this.photo = this.bitmap;
    this.pipeline.setPhoto(this.bitmap);
    this.edit = createEdit();
    this.history.clear(this.edit);
    this.stage.split = 0;
    this.comparing = false;
    this.stage.fit();
    document.body.classList.add('ready');
    this.refresh();
  }

  async save(kind) {
    const [type, most] = {
      full: ['image/jpeg', Infinity], web: ['image/jpeg', 2048], png: ['image/png', Infinity]
    }[kind];
    const blob = await this.pipeline.save(this.edit, { type, most });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.name}-edited.${type === 'image/png' ? 'png' : 'jpg'}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    document.querySelector('#save').hidePopover();
    this.ui.say(`Saved as ${link.download} (${Math.round(blob.size / 1024)} KB)`);
    this.redraw();
  }

  // A change is finished: remember it
  commit() {
    this.history.save(this.edit);
    this.refresh();
  }

  travel(direction) {
    const version = this.history.step(direction);
    if (!version) return;
    this.edit = version;
    this.pipeline.paintAll(version.strokes);
    this.refresh();
  }

  undo() {
    this.travel(-1);
  }

  redo() {
    this.travel(1);
  }

  reset() {
    this.edit = createEdit();
    this.pipeline.paintAll([]);
    this.commit();
  }

  straight() {
    this.edit.curve = [[0, 0], [1, 1]];
    this.commit();
  }

  turn() {
    const { edit } = this;
    const [x, y, w, h] = edit.crop;
    edit.turns = (edit.turns + (edit.flip ? 3 : 1)) % 4;
    edit.crop = [1 - y - h, x, h, w];                    // the frame turns with the photo
    this.commit();
  }

  mirror() {
    const { edit } = this;
    edit.flip = !edit.flip;
    edit.angle = -edit.angle;
    edit.crop[0] = 1 - edit.crop[0] - edit.crop[2];
    this.commit();
  }

  setMode(mode) {
    this.mode = mode;
    this.stage.fit();
    this.refresh();
  }

  compare() {
    this.comparing = !this.comparing;
    this.stage.split = this.comparing ? 0.5 : 0;
    this.refresh();
  }

  // From the finished picture to the photo, so that a crop doesn't move the paint
  spot(point) {
    return apply(toPhoto(this.photo, this.edit), point);
  }

  beginStroke(point, pictureWidth) {
    const a = this.spot([0, 0]);
    const b = this.spot([1, 0]);
    const length = Math.hypot(b[0] - a[0], ((b[1] - a[1]) * this.photo.height) / this.photo.width);
    this.stroke = {
      brush: this.brush.kind,
      radius: (this.brush.size / 2 / pictureWidth) * length,
      strength: this.brush.strength,
      points: [this.spot(point)]
    };
    this.pipeline.paint(this.stroke);
    this.redraw();
  }

  continueStroke(point) {
    const { points, radius } = this.stroke;
    const end = this.spot(point);
    const from = points.length;
    const shape = this.photo.height / this.photo.width;
    // One dot after each fifth of the brush, no matter how fast the hand is
    for (;;) {
      const last = points.at(-1);
      const [dx, dy] = [end[0] - last[0], end[1] - last[1]];
      const far = Math.hypot(dx, dy * shape);
      const step = radius * 0.4;
      if (far < step) break;
      points.push([last[0] + (dx * step) / far, last[1] + (dy * step) / far]);
    }
    this.pipeline.paint(this.stroke, from);
    this.redraw();
  }

  endStroke() {
    if (!this.stroke) return;
    this.edit.strokes.push(this.stroke);
    this.stroke = null;
    this.commit();
  }

  cancelStroke() {
    if (!this.stroke) return;
    this.stroke = null;
    this.pipeline.paintAll(this.edit.strokes);
  }

  // Draws in the next frame, no matter how often it's called
  redraw() {
    this.planned ??= requestAnimationFrame(() => {
      this.planned = null;
      if (this.bitmap) this.draw();
    });
  }

  draw() {
    const { canvas, edit, gl, mode, pipeline, stage } = this;
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    pipeline.setCurve(edit.curve);
    const shown = mode === 'crop' ? { ...edit, crop: FULL } : edit;
    pipeline.draw(shown, {
      area: stage.area(), size: finalSize(this.photo, shown), split: mode === 'crop' ? 0 : stage.split
    });
    stage.update();
    if (mode === 'curve') this.ui.curve.draw(edit.curve, pipeline.histogram(edit));
  }

  refresh() {
    this.ui.update(this);
    if (this.mode === 'looks' && this.bitmap) this.ui.showLooks(this.pipeline, this.edit);
    this.redraw();
  }
}

window.app = new App();
window.app.openAddress('./photos/lake.webp', 'Mountain lake');
