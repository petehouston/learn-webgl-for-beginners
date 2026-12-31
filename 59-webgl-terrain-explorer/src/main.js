import './style.css';
import { Flyer } from './Flyer.js';
import { SIZE, STEP, WORLD } from './island.js';
import { multiply } from './mat4.js';
import { Minimap } from './Minimap.js';
import { Scene } from './Scene.js';

const $ = (selector) => document.querySelector(selector);
const WORDS = ['coral', 'thunder', 'willow', 'amber', 'raven', 'juniper', 'frost', 'lantern',
  'pebble', 'comet', 'saffron', 'walrus', 'maple', 'whisper', 'copper', 'orchid'];

class App {
  constructor(gl) {
    this.gl = gl;
    this.canvas = gl.canvas;
    this.scene = new Scene(gl);
    this.flyer = new Flyer(gl.canvas, (x, z) => this.heightAt(x, z));
    this.map = new Minimap($('#map'));
    this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = ({ data }) => this.receive(data);
    this.hours = 8.2;
    this.playing = false;
    this.last = 0;
    this.reached = new Set();
    this.listen();
    this.setMode('tour');
    this.create(decodeURIComponent(location.hash.slice(1)) || 'coral');
  }

  listen() {
    this.flyer.onStart = () => this.setMode('fly');
    $('#seed').addEventListener('submit', (event) => {
      event.preventDefault();
      this.create($('#word').value.trim().toLowerCase() || 'coral');
      document.activeElement.blur();
    });
    $('#dice').addEventListener('click', () => {
      const others = WORDS.filter((word) => word !== this.word);
      this.create(others[Math.floor(Math.random() * others.length)]);
    });
    $('#hours').addEventListener('input', (event) => { this.hours = Number(event.target.value); });
    $('#play').addEventListener('click', () => {
      this.playing = !this.playing;
      $('#play').setAttribute('aria-pressed', this.playing);
    });
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.addEventListener('click', () => this.setMode(button.dataset.mode));
    }
    $('#tiles').addEventListener('click', () => this.toggleTiles());
    $('#photo').addEventListener('click', () => { this.photo = true; });
    $('#map').addEventListener('click', (event) => {
      if (this.flyer.mode === 'tour') this.setMode('fly');
      this.flyer.goTo(...this.map.toWorld(event));
    });
    addEventListener('keydown', (event) => {
      if (event.target.matches('input[type="text"]') || event.repeat) return;
      if (event.code === 'KeyF') this.setMode(this.flyer.mode === 'walk' ? 'fly' : 'walk');
      if (event.code === 'KeyT') this.toggleTiles();
      if (event.code === 'KeyH') document.body.classList.toggle('clean');
    });
  }

  create(word) {
    this.word = word;
    location.hash = encodeURIComponent(word);
    $('#word').value = word;
    $('#loading').hidden = false;
    this.worker.postMessage(word);
  }

  receive({ progress, world }) {
    if (progress) $('#loading i').style.width = `${progress * 100}%`;
    if (!world || world.word !== this.word) return;
    this.world = world;
    this.scene.setWorld(world);
    this.map.setWorld(world);
    try {
      this.reached = new Set(JSON.parse(localStorage.getItem(`skerry-${world.word}`)) ?? []);
    } catch { this.reached = new Set(); }
    $('#labels').replaceChildren(...world.peaks.map((peak) => {
      peak.label = document.createElement('span');
      peak.label.innerHTML = `<b>${peak.name}</b> ${Math.round(peak.height)} m`;
      return peak.label;
    }));
    this.showPeaks();
    $('#loading').hidden = true;
    if (!this.running) requestAnimationFrame((now) => this.frame(now));
    this.running = true;
  }

  // The same calculation as in the shaders, for the camera
  heightAt(x, z) {
    if (!this.world) return 0;
    const px = Math.max(0, Math.min(SIZE - 1.001, x / STEP + SIZE / 2));
    const pz = Math.max(0, Math.min(SIZE - 1.001, z / STEP + SIZE / 2));
    const i = Math.floor(pz) * SIZE + Math.floor(px);
    const [u, v] = [px % 1, pz % 1];
    const { heights } = this.world;
    return (heights[i] * (1 - u) + heights[i + 1] * u) * (1 - v)
      + (heights[i + SIZE] * (1 - u) + heights[i + SIZE + 1] * u) * v;
  }

  setMode(mode) {
    const { flyer } = this;
    if (mode === 'walk' && this.heightAt(flyer.place[0], flyer.place[2]) < 0) {
      this.say('You can only walk on land.');
      return;
    }
    flyer.mode = mode;
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', button.dataset.mode === mode);
    }
  }

  toggleTiles() {
    this.scene.tiles = 1 - this.scene.tiles;
    $('#tiles').setAttribute('aria-pressed', this.scene.tiles === 1);
  }

  say(text) {
    const box = $('#message');
    box.textContent = text;
    box.classList.add('on');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => box.classList.remove('on'), 3500);
  }

  showPeaks() {
    $('#peaks').textContent = `${this.reached.size} of ${this.world.peaks.length} peaks reached`;
  }

  // The names of the peaks, and a small reward for everyone who gets there
  updatePeaks(matrix) {
    const [ex, ey, ez] = this.flyer.place;
    const { clientWidth, clientHeight } = this.canvas;
    const taken = [];
    for (const peak of this.world.peaks) {
      const { x, z, height, label, name } = peak;
      const far = Math.hypot(x - ex, height - ey, z - ez);
      if (far < 130 && this.flyer.mode !== 'tour' && !this.reached.has(name)) {
        this.reached.add(name);
        try {
          localStorage.setItem(`skerry-${this.word}`, JSON.stringify([...this.reached]));
        } catch { /* private window: we just don't remember it */ }
        this.showPeaks();
        this.say(`You reached ${name}, ${Math.round(height)} meters.`);
      }
      const y = height + 30;
      const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
      const px = (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w;
      const py = (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w;
      const [left, top] = [(px + 1) / 2 * clientWidth, (1 - py) / 2 * clientHeight];
      const free = taken.every(([a, b]) => Math.abs(a - left) > 120 || Math.abs(b - top) > 22);
      const inside = w > 60 && Math.abs(px) < 1 && Math.abs(py) < 1;
      const visible = inside && free && this.sees(x, y, z);
      label.classList.toggle('on', visible);
      label.classList.toggle('reached', this.reached.has(name));
      if (!visible) continue;
      taken.push([left, top]);
      label.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
    }
  }

  // Is there a mountain between the camera and this point?
  sees(x, y, z) {
    const [ex, ey, ez] = this.flyer.place;
    for (let i = 1; i < 40; i += 1) {
      const t = i / 40;
      if (this.heightAt(ex + (x - ex) * t, ez + (z - ez) * t) > ey + (y - ey) * t) return false;
    }
    return true;
  }

  frame(now) {
    requestAnimationFrame((next) => this.frame(next));
    const time = now / 1000;
    const delta = Math.min(0.1, time - this.last);
    this.last = time;
    const { canvas, flyer, scene } = this;
    const ratio = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    scene.resize(width, height);

    if (this.playing) this.hours = (this.hours + delta * 0.4) % 24;
    scene.setTime(this.hours);
    flyer.update(delta);
    scene.draw({ eye: flyer.place, view: flyer.view, projection: flyer.projection, time });
    if (this.photo) this.savePhoto();

    this.updatePeaks(multiply(flyer.projection, flyer.view));
    this.map.draw(flyer.place, flyer.yaw, this.reached);
    this.showNumbers();
  }

  showNumbers() {
    const minutes = Math.round(this.hours * 60);
    const rest = String(minutes % 60).padStart(2, '0');
    $('#clock').textContent = `${Math.floor(minutes / 60)}:${rest}`;
    if (this.playing) $('#hours').value = this.hours;
    const turn = ((-this.flyer.yaw / Math.PI / 2) % 1 + 1) % 1;
    const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    $('#numbers').textContent = `${Math.round(this.flyer.place[1])} m high, looking `
      + names[Math.round(turn * 8) % 8];
  }

  // Must happen right after drawing, as long as the picture is still there
  savePhoto() {
    this.photo = false;
    this.canvas.toBlob((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${this.word}.jpg`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, 'image/jpeg', 0.92);
  }
}

const gl = $('#world').getContext('webgl2', { powerPreference: 'high-performance' });
if (gl) {
  window.app = new App(gl);
  $('#world').addEventListener('webglcontextlost', () => location.reload());
} else document.body.classList.add('fallback');
