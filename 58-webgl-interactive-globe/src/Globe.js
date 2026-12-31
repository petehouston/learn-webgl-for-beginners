import { createMesh, createProgram, loadTexture } from './gl.js';
import bordersFragment from './shaders/borders.frag?raw';
import bordersVertex from './shaders/borders.vert?raw';
import cloudsFragment from './shaders/clouds.frag?raw';
import earthFragment from './shaders/earth.frag?raw';
import earthVertex from './shaders/earth.vert?raw';
import skyFragment from './shaders/sky.frag?raw';
import skyVertex from './shaders/sky.vert?raw';

// A ball as a grid of longitude and latitude. The shader does the rest
function createBall(gl, columns, rows) {
  const uv = [];
  const indices = [];
  for (let row = 0; row <= rows; row += 1) {
    for (let column = 0; column <= columns; column += 1) {
      uv.push(column / columns, row / rows);
      if (row === rows || column === columns) continue;
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return createMesh(gl, [[new Float32Array(uv), 2]], new Uint32Array(indices));
}

// The sky, the Earth, the borders and the clouds
export class Globe {
  constructor(gl) {
    this.gl = gl;
    this.earth = createProgram(gl, earthVertex, earthFragment);
    this.clouds = createProgram(gl, earthVertex, cloudsFragment);
    this.sky = createProgram(gl, skyVertex, skyFragment);
    this.lines = createProgram(gl, bordersVertex, bordersFragment);
    this.ball = createBall(gl, 192, 96);
    this.screen = createMesh(gl, [[new Float32Array([-1, -1, 3, -1, -1, 3]), 2]]);
    this.maps = {};
    this.show = { clouds: 1, lights: 1, borders: 0 };
    this.shown = { ...this.show };
  }

  async load(onProgress) {
    const names = ['day', 'night', 'height', 'water', 'clouds'];
    let done = 0;
    const step = (value) => {
      done += 1;
      onProgress(done / (names.length + 1));
      return value;
    };
    const maps = names.map((name) => loadTexture(this.gl, `./earth/${name}.webp`).then(step));
    const borders = fetch('./borders.bin').then((response) => response.arrayBuffer()).then(step);
    (await Promise.all(maps)).forEach((texture, i) => { this.maps[names[i]] = texture; });
    this.borders = createMesh(this.gl, [[new Int16Array(await borders), 2, true]]);
  }

  // Layers don't jump, they fade in and out
  update(delta) {
    for (const [name, goal] of Object.entries(this.show)) {
      this.shown[name] += (goal - this.shown[name]) * (1 - Math.exp(-6 * delta));
    }
  }

  drawGround(camera, sun, time) {
    const { gl, maps, shown } = this;
    const drift = time * 0.0006;                           // the clouds move slowly
    const values = { matrix: camera.matrix, eye: camera.eye, sun, drift };
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    this.sky({ eye: camera.eye, view: camera.view, projection: camera.projection, sun, time });
    this.screen.draw();

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    this.earth({ ...values, ...maps, radius: 1, lights: shown.lights,
      shade: shown.clouds });
    this.ball.draw();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    if (shown.borders > 0.01) {
      this.lines({ matrix: camera.matrix, strength: shown.borders });
      this.borders.draw(gl.LINES);
    }
    if (shown.clouds > 0.01) {
      this.clouds({ ...values, clouds: maps.clouds, radius: 1.006, strength: shown.clouds });
      this.ball.draw();
    }
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
  }
}

