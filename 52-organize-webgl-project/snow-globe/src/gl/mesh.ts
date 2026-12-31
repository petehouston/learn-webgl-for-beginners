import type { Resources } from './resources';
import type { Shape } from './shapes';

// Position and normal on the graphics card, ready to draw
export class Mesh {
  private readonly vao: WebGLVertexArrayObject;
  private readonly count: number;

  constructor(private readonly gl: WebGL2RenderingContext, own: Resources, shape: Shape) {
    this.vao = own.vertexArray();
    this.count = shape.indices.length;
    gl.bindVertexArray(this.vao);
    [shape.position, shape.normal].forEach((data, location) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, own.buffer(new Float32Array(data)));
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
    });
    own.buffer(new Uint32Array(shape.indices), gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(null);
  }

  draw(): void {
    this.gl.bindVertexArray(this.vao);
    this.gl.drawElements(this.gl.TRIANGLES, this.count, this.gl.UNSIGNED_INT, 0);
  }
}
