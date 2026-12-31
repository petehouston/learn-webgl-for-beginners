import { Resources } from '../gl/resources';
import vertex from '../shaders/snow.vert';
import fragment from '../shaders/snow.frag';
import type { Camera, Part } from './part';

export class Snow implements Part {
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly at: Record<string, WebGLUniformLocation | null>;
  private time = 0;
  private storm = 1;

  constructor(private readonly gl: WebGL2RenderingContext, private readonly own: Resources,
    private readonly count = 900) {
    this.program = own.program(vertex, fragment);
    this.at = own.uniforms(this.program, ['camera', 'view', 'time', 'storm']);
    this.vao = own.vertexArray();
    const seeds = Float32Array.from({ length: count * 4 }, () => Math.random());
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, own.buffer(seeds));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  }

  shake(): void {
    this.storm = 1;
  }

  update(_time: number, delta: number): void {
    this.storm *= Math.exp(-0.35 * delta);
    this.time += delta * (0.25 + this.storm * 2);
  }

  draw({ projection, view }: Camera): void {
    const { gl, at } = this;
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(at.camera, false, projection);
    gl.uniformMatrix4fv(at.view, false, view);
    gl.uniform1f(at.time, this.time);
    gl.uniform1f(at.storm, this.storm);
    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.depthMask(true);
  }

  dispose(): void {
    this.own.free();
  }
}
