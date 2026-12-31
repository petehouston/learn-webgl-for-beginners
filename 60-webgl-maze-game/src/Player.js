import { TILE } from './lightmap.js';

const RADIUS = 0.13;                                       // of the body, in tiles
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const KEYS = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};

// Keyboard, mouse and fingers become: where to go and where to look
export class Controls {
  constructor(canvas) {
    Object.assign(this, { canvas, turn: [0, 0], stick: [0, 0], run: false, flare: false });
    this.keys = new Set();
    this.pointers = new Map();
    addEventListener('keydown', (event) => {
      this.run = event.shiftKey;
      if (event.code === 'Space') this.flare = true;
      if (KEYS[event.code]) this.keys.add(event.code);
      if (KEYS[event.code] || event.code === 'Space') event.preventDefault();
    });
    addEventListener('keyup', (event) => {
      this.run = event.shiftKey;
      this.keys.delete(event.code);
    });
    addEventListener('blur', () => this.keys.clear());
    canvas.addEventListener('pointerdown', (event) => {
      if (document.pointerLockElement) {
        this.flare = true;
        return;
      }
      canvas.setPointerCapture(event.pointerId);
      const stick = event.pointerType === 'touch' && event.clientX < canvas.clientWidth * 0.45;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, stick });
    });
    canvas.addEventListener('pointermove', (event) => this.move(event));
    for (const type of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(type, (event) => {
        if (this.pointers.get(event.pointerId)?.stick) this.stick = [0, 0];
        this.pointers.delete(event.pointerId);
      });
    }
  }

  move(event) {
    if (document.pointerLockElement) {
      this.turn[0] += event.movementX;
      this.turn[1] += event.movementY;
      return;
    }
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    const [dx, dy] = [event.clientX - pointer.x, event.clientY - pointer.y];
    if (pointer.stick) this.stick = [clamp(dx / 50, -1, 1), clamp(-dy / 50, -1, 1)];
    else {
      this.turn[0] += dx * 1.8;
      this.turn[1] += dy * 1.8;
      Object.assign(pointer, { x: event.clientX, y: event.clientY });
    }
  }

  // The wish for this frame, never longer than 1
  get way() {
    let [x, y] = this.stick;
    for (const key of this.keys) {
      x += KEYS[key][0];
      y += KEYS[key][1];
    }
    const length = Math.hypot(x, y);
    return length > 1 ? [x / length, y / length] : [x, y];
  }
}

// Who carries the lantern. All places are in tiles
export class Player {
  constructor(maze) {
    this.maze = maze;
    this.x = maze.start[0] + 0.5;
    this.y = maze.start[1] + 0.5;
    this.yaw = maze.isOpen(2, 1) ? -Math.PI / 2 : Math.PI;
    this.pitch = 0;
    this.speed = [0, 0];
    this.hearts = 3;
    this.oil = 1;
    this.safe = 0;                                         // seconds in which nothing can hurt us
    this.steps = 0;
    this.noise = 0;                                        // how far away a ghost can hear us
  }

  get tile() {
    return [Math.floor(this.x), Math.floor(this.y)];
  }

  get eye() {
    const bob = Math.sin(this.steps * Math.PI * 2) * 0.025 * Math.min(1, this.pace ?? 0);
    return [this.x * TILE, 1.62 + bob, this.y * TILE];
  }

  get way() {
    const flat = Math.cos(this.pitch);
    return [-Math.sin(this.yaw) * flat, Math.sin(this.pitch), -Math.cos(this.yaw) * flat];
  }

  update(delta, controls, closed) {
    this.yaw -= controls.turn[0] * 0.0024;
    this.pitch = clamp(this.pitch - controls.turn[1] * 0.0024, -1.3, 1.3);
    controls.turn = [0, 0];

    const [right, forward] = controls.way;
    const running = controls.run || Math.hypot(...controls.stick) > 0.95;
    const fast = (running ? 5 : 3) / TILE;
    const [sin, cos] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    const goal = [(cos * right - sin * forward) * fast, (-sin * right - cos * forward) * fast];
    const part = 1 - Math.exp(-11 * delta);
    this.speed = this.speed.map((value, i) => value + (goal[i] - value) * part);

    // First one direction, then the other one. That's how we slide along a wall
    const nextX = this.x + this.speed[0] * delta;
    if (this.fits(nextX, this.y, closed)) this.x = nextX;
    else this.speed[0] = 0;
    const nextY = this.y + this.speed[1] * delta;
    if (this.fits(this.x, nextY, closed)) this.y = nextY;
    else this.speed[1] = 0;

    this.pace = Math.hypot(...this.speed) * TILE / 3;      // 1 is a normal walk
    const before = Math.floor(this.steps);
    this.steps += this.pace * delta * 1.7;
    this.stepped = Math.floor(this.steps) !== before;
    this.noise = this.pace > 1.2 ? 8 : this.pace > 0.3 ? 2.5 : 0;
    this.oil = Math.max(0, this.oil - delta / 100);
    this.safe = Math.max(0, this.safe - delta);
  }

  // Are all four corners of the body in the open?
  fits(x, y, closed) {
    return [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([cx, cy]) => {
      const [tx, ty] = [Math.floor(x + cx * RADIUS), Math.floor(y + cy * RADIUS)];
      return this.maze.isOpen(tx, ty) && !closed(tx, ty);
    });
  }
}
