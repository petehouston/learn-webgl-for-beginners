import { angleBetween, between, scale, toPlace, toPoint } from './geo.js';
import { lookAt, multiply, perspective, project } from './mat4.js';

const FOV = 32;
const [CLOSE, FAR] = [1.25, 9];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const smooth = (t) => t * t * (3 - 2 * t);

// Always looks at the middle of the Earth. Its place is a latitude, a longitude and a distance
export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.lat = 25;
    this.lon = 10;
    this.distance = 4.4;
    this.fov = FOV;
    this.speed = [0, 0];
    this.shift = [0, 0];
    this.flight = null;
    this.pointers = new Map();
    this.resting = 0;
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      this.pointers.set(event.pointerId, [event.clientX, event.clientY]);
      this.speed = [0, 0];
      this.flight = null;
    });
    canvas.addEventListener('pointermove', (event) => this.move(event));
    for (const name of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(name, (event) => this.pointers.delete(event.pointerId));
    }
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom(Math.exp(event.deltaY * 0.0012));
    }, { passive: false });
    canvas.addEventListener('keydown', (event) => this.key(event));
  }

  move(event) {
    const last = this.pointers.get(event.pointerId);
    if (!last) return;
    const now = [event.clientX, event.clientY];
    if (this.pointers.size === 2) {
      const other = [...this.pointers].find(([id]) => id !== event.pointerId)[1];
      const far = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]);
      this.zoom(far(last) / far(now));
    } else {
      // How many degrees is one pixel? The closer we are, the fewer
      const step = (this.fov * (this.distance - 1)) / this.canvas.clientHeight;
      this.speed = [
        (-(now[0] - last[0]) * step) / Math.max(0.3, Math.cos((this.lat * Math.PI) / 180)),
        (now[1] - last[1]) * step
      ];
      this.turn(...this.speed);
    }
    this.pointers.set(event.pointerId, now);
    this.resting = 0;
  }

  turn(lon, lat) {
    this.lon = ((this.lon + lon + 540) % 360) - 180;
    this.lat = clamp(this.lat + lat, -85, 85);
  }

  zoom(factor) {
    this.distance = 1 + clamp((this.distance - 1) * factor, CLOSE - 1, FAR - 1);
    this.flight = null;
    this.resting = 0;
  }

  key(event) {
    const step = 4 * (this.distance - 1);
    const keys = {
      ArrowLeft: () => this.turn(-step, 0),
      ArrowRight: () => this.turn(step, 0),
      ArrowUp: () => this.turn(0, step),
      ArrowDown: () => this.turn(0, -step),
      '+': () => this.zoom(0.8),
      '-': () => this.zoom(1.25)
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    this.flight = null;
    this.resting = 0;
    keys[event.key]();
  }

  // Flies to a place. On long ways, the camera goes up in between, like a plane
  flyTo(lat, lon, distance = 2.2) {
    const [from, to] = [toPoint(this.lat, this.lon), toPoint(lat, lon)];
    const angle = angleBetween(from, to);
    this.speed = [0, 0];
    this.flight = {
      from, to, start: this.distance, end: distance, high: angle * 0.9, time: 0,
      duration: 1.2 + angle * 1.1
    };
  }

  update(delta) {
    const { flight } = this;
    if (flight) {
      flight.time = Math.min(1, flight.time + delta / flight.duration);
      const t = smooth(flight.time);
      [this.lat, this.lon] = toPlace(between(flight.from, flight.to, t));
      this.distance = flight.start + (flight.end - flight.start) * t
        + Math.sin(Math.PI * t) * flight.high;
      if (flight.time === 1) this.flight = null;
    } else if (!this.pointers.size) {
      this.turn(this.speed[0] * delta * 60, this.speed[1] * delta * 60);
      this.speed = this.speed.map((value) => value * Math.exp(-3.5 * delta));
    }

    const { clientWidth, clientHeight } = this.canvas;
    const aspect = clientWidth / clientHeight;
    this.fov = FOV / Math.min(1, aspect);                  // on a phone, the width counts
    this.eye = scale(toPoint(this.lat, this.lon), this.distance);
    this.view = lookAt(this.eye, [0, 0, 0], [0, 1, 0]);
    this.projection = perspective(this.fov, aspect, 0.05, 30, this.shift);
    this.matrix = multiply(this.projection, this.view);
  }

  // Where is this point on the page? null if it's behind the Earth
  toScreen(point) {
    const [ex, ey, ez] = this.eye;
    if (point[0] * ex + point[1] * ey + point[2] * ez < 1.02) return null;
    const [x, y] = project(this.matrix, point);
    return [((x + 1) / 2) * this.canvas.clientWidth, ((1 - y) / 2) * this.canvas.clientHeight];
  }
}
