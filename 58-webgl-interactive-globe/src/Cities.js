import { toPoint } from './geo.js';
import { createMesh, createProgram } from './gl.js';
import cityFragment from './shaders/city.frag?raw';
import cityVertex from './shaders/city.vert?raw';

const plain = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// All cities: points on the globe, names next to them, and the search
export class Cities {
  constructor(gl, list, layer) {
    this.gl = gl;
    this.program = createProgram(gl, cityVertex, cityFragment);
    this.list = list.map(([name, country, lat, lon, people], index) => ({
      index, name, country, lat, lon, people: people * 1000,
      point: toPoint(lat, lon), key: plain(name), chosen: false
    }));
    this.layer = layer;
    this.labels = new Map();
    this.hovered = null;
    this.rebuild();
  }

  // Each point gets its size from the number of people
  rebuild() {
    this.mesh?.delete();
    const info = this.list.flatMap(({ people, chosen, index }) =>
      [Math.min(1, Math.sqrt(people / 2e7)), chosen ? 1 : 0, index]);
    this.mesh = createMesh(this.gl, [
      [new Float32Array(this.list.flatMap(({ point }) => point)), 3], [new Float32Array(info), 3]
    ]);
  }

  choose(cities) {
    for (const city of this.list) city.chosen = cities.has(city);
    this.rebuild();
  }

  find(text) {
    const key = plain(text.split(',')[0].trim());
    if (!key) return [];
    const score = (city) => {
      if (city.key.startsWith(key)) return 2;
      return city.key.includes(` ${key}`) || plain(city.country).startsWith(key) ? 1 : 0;
    };
    return this.list.filter(score).sort((a, b) => score(b) - score(a) || b.people - a.people)
      .slice(0, 6);
  }

  // The city under the mouse
  near(camera, x, y, reach = 14) {
    let best = null;
    for (const city of this.list) {
      const place = camera.toScreen(city.point);
      if (!place) continue;
      const far = Math.hypot(place[0] - x, place[1] - y);
      if (far < reach) [best, reach] = [city, far];
    }
    return best;
  }

  draw(camera, ratio) {
    const { gl } = this;
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.program({
      matrix: camera.matrix, eye: camera.eye, ratio, tint: [1, 0.55, 0.4],
      close: Math.max(0, Math.min(1, (4 - camera.distance) / 2.5)),
      hovered: this.hovered?.index ?? -1
    });
    this.mesh.draw(gl.POINTS);
    gl.enable(gl.DEPTH_TEST);
  }

  // Important names first. A name that would cover another one stays hidden
  placeLabels(camera) {
    const taken = [];
    const visible = new Map();
    const most = camera.distance < 2.6 ? 34 : 16;
    const order = [this.hovered, ...this.list.filter((city) => city.chosen), ...this.list];
    for (const city of order) {
      if (visible.size >= most) break;
      if (!city || visible.has(city)) continue;
      const place = camera.toScreen(city.point);
      if (!place) continue;
      const [x, y] = [place[0] + 9, place[1] - 9];
      const width = 14 + city.name.length * 7.4;
      const free = taken.every(([left, top, size]) =>
        x > left + size || x + width < left || Math.abs(y - top) > 20);
      if (!free && city !== this.hovered) continue;
      taken.push([x, y, width]);
      visible.set(city, [x, y]);
    }
    for (const [city, label] of this.labels) {
      if (visible.has(city)) continue;
      label.remove();
      this.labels.delete(city);
    }
    for (const [city, [x, y]] of visible) {
      let label = this.labels.get(city);
      if (!label) {
        label = document.createElement('span');
        label.textContent = city.name;
        this.layer.append(label);
        this.labels.set(city, label);
      }
      label.classList.toggle('chosen', city.chosen || city === this.hovered);
      label.style.transform = `translate(${x}px, ${y}px)`;
    }
  }
}
