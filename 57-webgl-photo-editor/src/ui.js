import { BRUSHES, LOOKS, RATIOS, SAMPLES, SLIDERS } from './config.js';
import { CurveEditor } from './CurveEditor.js';

const $ = (selector) => document.querySelector(selector);
const create = (tag, props = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
};

// All buttons and sliders. They only call the app, they know nothing about WebGL
export class UI {
  constructor(app) {
    this.app = app;
    this.sliders = new Map();
    for (const { title, items } of SLIDERS) {
      $('#adjust').append(create('h3', { textContent: title }));
      for (const { key, name, low = -1 } of items) {
        $('#adjust').append(this.slider(key, name, low * 100, 100, () => 0,
          (value) => { app.edit.sliders[key] = value / 100; }));
      }
    }
    this.makeLooks();
    this.curve = new CurveEditor($('#curve'), {
      change: (points) => {
        app.edit.curve = points;
        app.redraw();
      },
      done: () => app.commit()
    });
    $('#crop-tools').append(this.choice('ratio', Object.keys(RATIOS), (name) => {
      app.stage.setRatio(name);
      app.commit();
    }), this.slider('angle', 'Straighten', -15, 15, () => 0,
      (value) => { app.edit.angle = value; }, 0.1));
    this.makeBrushes();
    for (const sample of SAMPLES) {
      const button = create('button', { ariaLabel: sample.name, title: sample.name });
      button.style.backgroundImage = `url(./photos/small/${sample.file})`;
      button.addEventListener('click', () => app.openAddress(`./photos/${sample.file}`, sample.name));
      $('#samples').append(button);
    }
    for (const button of document.querySelectorAll('[data-act]')) {
      button.addEventListener('click', () => app[button.dataset.act](button.dataset.value));
    }
    for (const tab of document.querySelectorAll('[role=tab]')) {
      tab.addEventListener('click', () => app.setMode(tab.dataset.mode));
    }
  }

  slider(key, name, min, max, neutral, change, step = 1) {
    const input = create('input', { type: 'range', min, max, step, value: neutral() });
    const output = create('output', { textContent: '0' });
    const title = create('span', { textContent: name });
    const label = create('label', { className: 'slider' }, title, output, input);
    const zero = Math.max(0, min);
    const percent = (value) => `${((value - min) / (max - min)) * 100}%`;
    const show = (value) => {
      input.value = value;
      const plus = value > 0 && min < 0 ? '+' : '';
      output.textContent = plus + Number(value).toFixed(step < 1 ? 1 : 0);
      input.style.setProperty('--from', percent(Math.min(value, zero)));
      input.style.setProperty('--to', percent(Math.max(value, zero)));
    };
    input.addEventListener('input', () => {
      show(Number(input.value));
      change(Number(input.value));
      this.app.redraw();
    });
    input.addEventListener('change', () => this.app.commit());
    label.addEventListener('dblclick', () => {
      show(neutral());
      change(neutral());
      this.app.commit();
    });
    this.sliders.set(key, show);
    show(neutral());
    return label;
  }

  choice(name, options, change) {
    const row = create('div', { className: 'choice' });
    options.forEach((option, i) => {
      const input = create('input', { type: 'radio', name, value: option, checked: i === 0 });
      input.addEventListener('change', () => change(option));
      row.append(create('label', {}, input, create('span', { textContent: option })));
    });
    return row;
  }

  makeLooks() {
    const { app } = this;
    this.looks = new Map();
    for (const [id, { name }] of Object.entries(LOOKS)) {
      const picture = create('canvas', { width: 132, height: 88 });
      const title = create('span', { textContent: name });
      const button = create('button', { className: 'look' }, picture, title);
      button.addEventListener('click', () => {
        app.edit.look = id;
        app.commit();
      });
      this.looks.set(id, { button, pen: picture.getContext('2d') });
      $('#look-list').append(button);
    }
    $('#look-list').after(this.slider('strength', 'Strength', 0, 100, () => 100,
      (value) => { app.edit.strength = value / 100; }));
  }

  makeBrushes() {
    const { app } = this;
    const names = Object.fromEntries(Object.entries(BRUSHES).map(([id, { name }]) => [name, id]));
    $('#brush-tools').append(
      this.choice('brush', Object.keys(names), (name) => { app.brush.kind = names[name]; }),
      this.slider('size', 'Size', 10, 300, () => 90, (value) => { app.brush.size = value; }),
      this.slider('power', 'Strength', 5, 100, () => 50,
        (value) => { app.brush.strength = value / 100; })
    );
  }

  // Small previews of all looks, made by the same shader as the big picture
  showLooks(pipeline, edit) {
    for (const [id, { pen }] of this.looks) {
      const small = { ...edit, look: id, strength: 1 };
      pen.putImageData(pipeline.read(small, 132, 88), 0, 0);
    }
  }

  // Everything on the page follows the edit, also after undo
  update({ edit, history, mode, comparing }) {
    for (const [key, value] of Object.entries(edit.sliders)) {
      this.sliders.get(key)(Math.round(value * 100));
    }
    this.sliders.get('strength')(Math.round(edit.strength * 100));
    this.sliders.get('angle')(edit.angle);
    for (const [id, { button }] of this.looks) {
      button.setAttribute('aria-pressed', id === edit.look);
    }
    $('[data-act=undo]').disabled = !history.canUndo;
    $('[data-act=redo]').disabled = !history.canRedo;
    $('[data-act=compare]').setAttribute('aria-pressed', comparing);
    document.body.dataset.mode = mode;
    for (const tab of document.querySelectorAll('[role=tab]')) {
      tab.setAttribute('aria-selected', tab.dataset.mode === mode);
    }
  }

  say(text) {
    const message = $('#message');
    message.textContent = text;
    message.classList.add('show');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => message.classList.remove('show'), 2600);
  }
}
