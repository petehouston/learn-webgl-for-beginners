import { Mesh } from '../gl/mesh';
import { Resources } from '../gl/resources';
import { lathe } from '../gl/shapes';
import { multiply, place } from '../math/mat4';
import vertex from '../shaders/globe.vert';
import fragment from '../shaders/glass.frag';
import type { Camera, Part } from './part';

// The glass ball around everything. It is drawn last, since it is transparent
export class Glass implements Part {
  private readonly program: WebGLProgram;
  private readonly at: Record<string, WebGLUniformLocation | null>;
  private readonly mesh: Mesh;

  constructor(private readonly gl: WebGL2RenderingContext, private readonly own: Resources) {
    this.program = own.program(vertex, fragment);
    this.at = own.uniforms(this.program, ['camera', 'model', 'eye']);
    const outline = Array.from({ length: 33 }, (_, i) => {
      const angle = -0.55 + (i / 32) * (Math.PI / 2 + 0.55);
      return [Math.max(0, Math.cos(angle)), Math.sin(angle)];
    });
    this.mesh = new Mesh(gl, own, lathe(outline, 64, true));
  }

  update(): void {}

  draw({ projection, view, eye }: Camera): void {
    const { gl, at } = this;
    gl.enable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(at.camera, false, multiply(projection, view));
    gl.uniformMatrix4fv(at.model, false, place(0, 0, 0));
    gl.uniform3fv(at.eye, eye);
    this.mesh.draw();
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    this.own.free();
  }
}
