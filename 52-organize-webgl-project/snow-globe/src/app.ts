import { lookAt, perspective } from './math/mat4';
import { Resources } from './gl/resources';
import { Glass } from './scene/glass';
import { Snow } from './scene/snow';
import { Village } from './scene/village';
import type { Part } from './scene/part';

export class App {
  private readonly gl: WebGL2RenderingContext;
  private readonly snow: Snow;
  private readonly parts: Part[];
  private readonly off = new AbortController();
  private frame = 0;
  private last = 0;
  private turn = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2');
    if (!gl) throw new Error('This browser has no WebGL 2');
    this.gl = gl;
    this.snow = new Snow(gl, new Resources(gl));
    const village = new Village(gl, new Resources(gl));
    this.parts = [village, this.snow, new Glass(gl, new Resources(gl))];
    canvas.addEventListener('click', () => this.snow.shake(), { signal: this.off.signal });
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const time = now / 1000;
    const delta = Math.min(0.1, time - this.last);
    this.last = time;
    this.turn += delta * 0.4;

    const { gl, canvas } = this;
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0.09, 0.13, 0.26, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const eye = [Math.sin(this.turn) * 4.2, 1.1, Math.cos(this.turn) * 4.2];
    const camera = {
      projection: perspective(38, width / height, 0.1, 50),
      view: lookAt(eye, [0, -0.2, 0]),
      eye
    };
    for (const part of this.parts) {
      part.update(time, delta);
      part.draw(camera);
    }
  };

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.off.abort();
    for (const part of this.parts) part.dispose();
  }
}
