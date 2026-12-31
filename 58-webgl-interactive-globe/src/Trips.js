import { angleBetween, between, EARTH, scale, toPoint } from './geo.js';
import { createMesh, createProgram } from './gl.js';
import arcFragment from './shaders/arc.frag?raw';
import arcVertex from './shaders/arc.vert?raw';

const STEPS = 96;
const TINTS = [
  [1, 0.42, 0.35], [1, 0.8, 0.3], [0.4, 0.9, 0.75], [0.5, 0.7, 1], [0.95, 0.55, 0.9]
];

// A trip from one city to another: the line over the globe and all numbers about it
export class Trip {
  constructor(gl, from, to, number) {
    this.from = from;
    this.to = to;
    this.a = toPoint(from.lat, from.lon);
    this.b = toPoint(to.lat, to.lon);
    this.angle = angleBetween(this.a, this.b);
    this.kilometers = Math.round(this.angle * EARTH);
    this.hours = 0.5 + this.kilometers / 880;              // half an hour to climb and to land
    this.tint = TINTS[number % TINTS.length];
    this.grown = 0;

    const places = [];
    const nexts = [];
    const info = [];
    for (let i = 0; i <= STEPS; i += 1) {
      const place = this.at(i / STEPS);
      const next = this.at((i + 1) / STEPS);
      for (const side of [-1, 1]) {
        places.push(...place);
        nexts.push(...next);
        info.push(side, i / STEPS);
      }
    }
    this.mesh = createMesh(gl, [
      [new Float32Array(places), 3], [new Float32Array(nexts), 3], [new Float32Array(info), 2]
    ]);
  }

  // The longer the way, the higher the arc
  at(t) {
    const height = Math.sin(Math.PI * Math.min(t, 1)) * Math.min(0.45, this.angle * 0.17);
    return scale(between(this.a, this.b, t), 1.004 + height);
  }
}

export class TripPainter {
  constructor(gl) {
    this.gl = gl;
    this.program = createProgram(gl, arcVertex, arcFragment);
  }

  draw(trips, camera, { time, ratio, plane }) {
    const { gl } = this;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const trip of trips) {
      this.program({
        matrix: camera.matrix,
        screen: [gl.canvas.width, gl.canvas.height],
        width: 3.4 * ratio,
        tint: trip.tint,
        grown: trip.grown,
        plane: plane?.trip === trip ? plane.t : -1,
        parts: Math.max(4, Math.round(trip.angle * 14)),
        time
      });
      trip.mesh.draw(gl.TRIANGLE_STRIP);
    }
    gl.depthMask(true);
  }
}
