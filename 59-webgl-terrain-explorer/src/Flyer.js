import { WORLD } from './island.js';
import { lookAlong, perspective } from './mat4.js';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const EYES = 2;                                            // meters above the ground on foot
const KEYS = {
  KeyW: [0, 0, 1], ArrowUp: [0, 0, 1], KeyS: [0, 0, -1], ArrowDown: [0, 0, -1],
  KeyD: [1, 0, 0], ArrowRight: [1, 0, 0], KeyA: [-1, 0, 0], ArrowLeft: [-1, 0, 0],
  KeyE: [0, 1, 0], Space: [0, 1, 0], KeyQ: [0, -1, 0]
};

// The camera: it flies, walks or shows us around
export class Flyer {
  constructor(canvas, heightAt) {
    Object.assign(this, { canvas, heightAt, mode: 'tour', fov: 62, yaw: 0, pitch: -0.1, roll: 0 });
    this.place = [0, 900, 4200];
    this.speed = [0, 0, 0];
    this.keys = new Set();
    this.pointers = new Map();
    this.stick = [0, 0];
    this.angle = 0.6;                                      // where we are on the tour
    this.onStart = () => {};
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      const stick = event.pointerType === 'touch' && event.clientX < canvas.clientWidth * 0.4;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, stick });
    });
    canvas.addEventListener('pointermove', (event) => this.look(event));
    for (const type of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(type, (event) => {
        if (this.pointers.get(event.pointerId)?.stick) this.stick = [0, 0];
        this.pointers.delete(event.pointerId);
      });
    }
    addEventListener('keydown', (event) => {
      if (event.target.matches('input[type="text"]') || event.metaKey || event.ctrlKey) return;
      this.fast = event.shiftKey;
      if (!KEYS[event.code]) return;
      event.preventDefault();
      this.keys.add(event.code);
      if (this.mode === 'tour') this.onStart();
    });
    addEventListener('keyup', (event) => {
      this.fast = event.shiftKey;
      this.keys.delete(event.code);
    });
    addEventListener('blur', () => this.keys.clear());
  }

  look(event) {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    const [dx, dy] = [event.clientX - pointer.x, event.clientY - pointer.y];
    if (this.mode === 'tour' && Math.hypot(dx, dy) > 6) this.onStart();
    if (pointer.stick) {
      this.stick = [clamp(dx / 60, -1, 1), clamp(-dy / 60, -1, 1)];
      return;
    }
    this.yaw -= dx * 0.0032;
    this.pitch = clamp(this.pitch - dy * 0.0032, -1.5, 1.5);
    Object.assign(pointer, { x: event.clientX, y: event.clientY });
  }

  // The direction we look in
  get way() {
    const flat = Math.cos(this.pitch);
    return [-Math.sin(this.yaw) * flat, Math.sin(this.pitch), -Math.cos(this.yaw) * flat];
  }

  goTo(x, z) {
    this.place = [x, Math.max(this.heightAt(x, z), 0) + (this.mode === 'walk' ? EYES : 260), z];
    this.speed = [0, 0, 0];
  }

  update(delta) {
    if (this.mode === 'tour') this.tour(delta);
    else this.move(delta);
    const { clientWidth, clientHeight } = this.canvas;
    this.view = lookAlong(this.place, this.way);
    this.projection = perspective(this.fov, clientWidth / clientHeight, 1.5, 60000);
  }

  move(delta) {
    const wish = [this.stick[0], 0, this.stick[1]];
    for (const key of this.keys) KEYS[key].forEach((value, i) => { wish[i] += value; });
    const [x, y, z] = this.place;
    const ground = Math.max(this.heightAt(x, z), this.mode === 'walk' ? -0.6 : 0);
    const walking = this.mode === 'walk';
    // The higher we are, the faster we fly
    let fast = walking ? 7 : 70 + Math.max(0, y - ground) * 0.35;
    if (this.fast) fast *= walking ? 4 : 3.5;

    const [sin, cos] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    const way = walking ? [-sin, 0, -cos] : this.way;
    const goal = [
      (way[0] * wish[2] + cos * wish[0]) * fast,
      (way[1] * wish[2] + wish[1]) * fast,
      (way[2] * wish[2] - sin * wish[0]) * fast
    ];
    const part = 1 - Math.exp(-(walking ? 10 : 2.6) * delta);
    this.speed = this.speed.map((value, i) => value + (goal[i] - value) * part);
    this.place = this.place.map((value, i) => value + this.speed[i] * delta);

    // Not through the ground, and not to the end of the world
    const edge = WORLD * 0.9;
    this.place[0] = clamp(this.place[0], -edge, edge);
    this.place[2] = clamp(this.place[2], -edge, edge);
    const floor = Math.max(this.heightAt(this.place[0], this.place[2]), walking ? -0.6 : 0);
    if (walking) this.place[1] += (floor + EYES - this.place[1]) * (1 - Math.exp(-14 * delta));
    this.place[1] = clamp(this.place[1], floor + (walking ? 1.2 : 4), 6000);
  }

  // Around the island, over the valleys, always with a look at the mountains
  tour(delta) {
    this.angle += delta * 0.03;
    const at = (angle) => {
      const radius = 2700 + Math.sin(angle * 3) * 1100;
      return [Math.sin(angle) * radius, Math.cos(angle) * radius];
    };
    const [x, z] = at(this.angle);
    let high = 0;                                          // the highest point on the way
    for (let i = 0; i < 8; i += 1) {
      high = Math.max(high, this.heightAt(...at(this.angle + i * 0.05)));
    }
    const part = 1 - Math.exp(-0.5 * delta);
    this.place = [x, this.place[1] + (high + 190 - this.place[1]) * part, z];
    const [ax, az] = at(this.angle + 0.5);
    const goal = Math.atan2(x - ax * 0.72, z - az * 0.72);
    const turn = ((((goal - this.yaw) / Math.PI / 2 + 0.5) % 1) + 1) % 1 - 0.5;
    this.yaw += turn * Math.PI * 2 * (1 - Math.exp(-1.2 * delta));
    this.pitch += (-0.2 - this.pitch) * part;
  }
}
