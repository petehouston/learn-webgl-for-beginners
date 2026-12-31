import { Camera } from './Camera.js';
import { Cities } from './Cities.js';
import { dot, sunPlace, toPlace, toPoint } from './geo.js';
import { Globe } from './Globe.js';
import { Trip, TripPainter } from './Trips.js';
import { UI } from './ui.js';

const FIRST = [
  ['New York City', 'London'], ['London', 'Cairo'], ['Cairo', 'Tokyo'], ['Tokyo', 'Sydney']
];
const HOUR = 3600000;

class App {
  constructor(gl) {
    this.gl = gl;
    this.canvas = gl.canvas;
    this.globe = new Globe(gl);
    this.camera = new Camera(this.canvas);
    this.painter = new TripPainter(gl);
    this.trips = [];
    this.flight = null;                                    // { trip, t } while a plane is in the air
    this.touring = false;
    this.hours = 0;
    this.last = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  async start() {
    this.ui = new UI(this);
    const response = await fetch('./cities.json');
    this.cities = new Cities(this.gl, await response.json(), document.querySelector('#labels'));
    await this.globe.load((value) => this.ui.progress(value));
    this.restore();
    this.listen();
    this.camera.lon = sunPlace(new Date())[1] - 35;         // most of what we see is in the sun
    requestAnimationFrame((now) => this.frame(now));
  }

  listen() {
    const { canvas } = this;
    let pressed = null;
    canvas.addEventListener('pointerdown', (event) => {
      pressed = [event.clientX, event.clientY];
      this.stop();
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      this.hover(this.cities.near(this.camera, event.clientX, event.clientY));
    });
    canvas.addEventListener('click', (event) => {
      if (Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5) return;
      const city = this.cities.near(this.camera, event.clientX, event.clientY, 24);
      this.hover(city);
      if (city) this.ui.pick(city);
    });
  }

  hover(city) {
    this.cities.hovered = city;
    this.canvas.style.cursor = city ? 'pointer' : 'grab';
    if (!city) {
      this.ui.showCity(null);
      return;
    }
    const high = dot(city.point, this.sun);
    let light = "It's day there.";
    if (high < -0.1) light = "It's night there.";
    else if (high < 0.1) light = 'The sun is close to the horizon.';
    this.ui.showCity(city, light);
  }

  restore() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('meridian'));
    } catch {
      // Private windows may forbid it. Then we take the examples
    }
    const byName = (name) => this.cities.list.find((city) => city.name === name);
    for (const [from, to] of saved ?? FIRST) {
      const [a, b] = [byName(from), byName(to)];
      if (a && b) this.trips.push(new Trip(this.gl, a, b, this.trips.length));
    }
    this.tripsChanged();
  }

  tripsChanged() {
    this.cities.choose(new Set(this.trips.flatMap(({ from, to }) => [from, to])));
    this.ui.showTrips(this.trips);
    try {
      const names = this.trips.map(({ from, to }) => [from.name, to.name]);
      localStorage.setItem('meridian', JSON.stringify(names));
    } catch {
      // Not saved, but everything else works
    }
  }

  addTrip(from, to) {
    const trip = new Trip(this.gl, from, to, this.trips.length);
    this.trips.push(trip);
    this.tripsChanged();
    this.watch(trip);
  }

  removeTrip(trip) {
    if (this.flight?.trip === trip) this.stop();
    trip.mesh.delete();
    this.trips.splice(this.trips.indexOf(trip), 1);
    this.tripsChanged();
  }

  visit(city) {
    this.stop();
    this.camera.flyTo(city.lat, city.lon, 2.3);
  }

  // First to the start, then the plane takes off
  watch(trip) {
    this.camera.flyTo(trip.from.lat, trip.from.lon, 2.6);
    this.flight = { trip, t: 0 };
    trip.grown = 0;
  }

  tour() {
    if (this.touring) {
      this.stop();
      return;
    }
    this.touring = true;
    this.ui.showTour(true);
    this.watch(this.trips[0]);
  }

  stop() {
    if (this.flight) this.flight.trip.grown = 1;
    this.flight = null;
    this.touring = false;
    this.ui.showTour(false);
  }

  updateFlight(delta) {
    for (const trip of this.trips) {
      if (trip !== this.flight?.trip) trip.grown = Math.min(1, trip.grown + delta * 0.8);
    }
    if (!this.flight || this.camera.flight) return;
    const { trip } = this.flight;
    this.flight.t += delta / (1.6 + trip.angle * 2.2);
    trip.grown = Math.max(trip.grown, this.flight.t);
    if (this.flight.t < 1) {
      const place = trip.at(this.flight.t);
      const [lat, lon] = toPlace(place.map((value) => value / Math.hypot(...place)));
      const camera = this.camera;
      const part = 1 - Math.exp(-5 * delta);
      camera.lat += (lat - camera.lat) * part;
      camera.lon += ((((lon - camera.lon) % 360) + 540) % 360 - 180) * part;
      const goal = 2.4 + Math.sin(Math.PI * this.flight.t) * Math.min(1.2, trip.angle * 0.6);
      camera.distance += (goal - camera.distance) * part;
      return;
    }
    const next = this.trips[this.trips.indexOf(trip) + 1];
    if (this.touring && next) this.watch(next);
    else this.stop();
  }

  setLayer(name, on) {
    if (name === 'names') document.querySelector('#labels').hidden = !on;
    else this.globe.show[name] = on ? 1 : 0;
  }

  setHours(hours) {
    this.hours = hours;
  }

  now() {
    this.hours = 0;
  }

  resize() {
    const { canvas } = this;
    this.ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * this.ratio);
    const height = Math.round(canvas.clientHeight * this.ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    this.gl.viewport(0, 0, width, height);
    const wide = canvas.clientWidth > 760;
    this.camera.shift = wide ? [320 / canvas.clientWidth, 0] : [0, 0.34];
  }

  frame(now) {
    requestAnimationFrame((next) => this.frame(next));
    const { camera, cities, gl, globe } = this;
    const time = now / 1000;
    const delta = Math.min(0.1, time - this.last);
    this.last = time;
    const date = new Date(Date.now() + this.hours * HOUR);
    this.sun = toPoint(...sunPlace(date));

    this.resize();
    this.updateFlight(delta);
    camera.resting += delta;
    const idle = camera.resting > 4 && !this.flight && !camera.flight;
    if (idle && !this.calm) camera.turn(delta * 2.5, 0);
    camera.update(delta);
    globe.update(delta);

    gl.clear(gl.DEPTH_BUFFER_BIT);
    globe.drawGround(camera, this.sun, time);
    cities.draw(camera, this.ratio);
    this.painter.draw(this.trips, camera, { time, ratio: this.ratio, plane: this.flight });
    cities.placeLabels(camera);
    this.ui.showTime(date, this.hours);
  }
}

const canvas = document.querySelector('#globe');
const gl = canvas.getContext('webgl2');
if (gl) {
  window.app = new App(gl);
  window.app.start();
  canvas.addEventListener('webglcontextlost', () => location.reload());
} else document.body.classList.add('fallback');
