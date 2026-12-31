import { Mesh } from '../gl/mesh';
import { Resources } from '../gl/resources';
import { box, lathe, roof } from '../gl/shapes';
import { multiply, place } from '../math/mat4';
import vertex from '../shaders/globe.vert';
import fragment from '../shaders/village.frag';
import type { Camera, Part } from './part';

interface Thing {
  mesh: Mesh;
  model: Float32Array;
  tint: number[];
  snowy: number;
}

// The wooden base, the hill, the house and the fir trees
export class Village implements Part {
  private readonly program: WebGLProgram;
  private readonly at: Record<string, WebGLUniformLocation | null>;
  private readonly things: Thing[] = [];

  constructor(private readonly gl: WebGL2RenderingContext, private readonly own: Resources) {
    this.program = own.program(vertex, fragment);
    this.at = own.uniforms(this.program, ['camera', 'model', 'tint', 'snowy']);
    const mesh = (shape: Parameters<typeof lathe>[0] | ReturnType<typeof box>) =>
      new Mesh(gl, own, Array.isArray(shape) ? lathe(shape) : shape);
    const add = (thing: Mesh, model: Float32Array, tint: number[], snowy = 0) =>
      this.things.push({ mesh: thing, model, tint, snowy });

    const here = place(0, 0, 0);
    add(mesh([[0, -1.3], [1, -1.3], [1.02, -1.22], [0.86, -0.85], [0.84, -0.56], [0.7, -0.5]]),
      here, [0.3, 0.12, 0.06]);
    add(mesh([[1.0, -1.12], [1.03, -1.1], [0.965, -0.98], [0.94, -0.98]]), here, [0.75, 0.5, 0.15]);
    const hill = Array.from({ length: 13 }, (_, i) => {
      const r = 0.86 * (1 - i / 12);
      return [r, -0.48 + 0.12 * Math.cos((r / 0.86) * Math.PI * 0.5)];
    });
    add(new Mesh(gl, own, lathe(hill, 48, true)), here, [0.85, 0.9, 1]);

    const house = place(0.05, -0.38, 0, 1, 0.5);
    add(mesh(box(0.5, 0.36, 0.38)), multiply(house, place(0, 0.18, 0)), [0.62, 0.08, 0.06]);
    add(mesh(roof(0.6, 0.27, 0.5)), multiply(house, place(0, 0.36, 0)), [0.25, 0.15, 0.12], 1);
    add(mesh(box(0.08, 0.2, 0.08)), multiply(house, place(0.15, 0.58, 0.02)), [0.3, 0.1, 0.07], 1);
    const light = mesh(box(0.09, 0.1, 0.02));
    for (const x of [-0.15, 0.15]) {
      add(light, multiply(house, place(x, 0.2, 0.19)), [1.6, 1.1, 0.35]);
    }
    add(mesh(box(0.1, 0.2, 0.02)), multiply(house, place(0, 0.1, 0.19)), [0.2, 0.07, 0.04]);

    const fir = mesh([
      [0.04, 0], [0.04, 0.1], [0.2, 0.1], [0.08, 0.3], [0.16, 0.3], [0.06, 0.47], [0.12, 0.47], [0, 0.68]
    ]);
    for (const [x, z, size] of [
      [-0.5, 0.15, 1], [-0.38, -0.35, 1.15], [0.52, -0.25, 0.9], [0.2, 0.55, 0.62], [-0.2, 0.55, 0.75],
      [0.15, -0.55, 0.85], [0.58, 0.2, 0.6]
    ]) {
      const y = -0.49 + 0.12 * Math.cos((Math.hypot(x, z) / 0.86) * Math.PI * 0.5);
      add(fir, place(x, y, z, size), [0.05, 0.22, 0.12], 1);
    }
  }

  update(): void {}

  draw({ projection, view }: Camera): void {
    const { gl, at } = this;
    gl.disable(gl.BLEND);
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(at.camera, false, multiply(projection, view));
    for (const { mesh, model, tint, snowy } of this.things) {
      gl.uniformMatrix4fv(at.model, false, model);
      gl.uniform3fv(at.tint, tint);
      gl.uniform1f(at.snowy, snowy);
      mesh.draw();
    }
  }

  dispose(): void {
    this.own.free();
  }
}
