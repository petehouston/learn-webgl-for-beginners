// Creates WebGL objects and remembers them, so that they can be freed together
export class Resources {
  private readonly cleaners: (() => void)[] = [];

  constructor(private readonly gl: WebGL2RenderingContext) {}

  get size(): number {
    return this.cleaners.length;
  }

  buffer(data: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>,
    target: number = this.gl.ARRAY_BUFFER): WebGLBuffer {
    const { gl } = this;
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    this.cleaners.push(() => gl.deleteBuffer(buffer));
    return buffer;
  }

  vertexArray(): WebGLVertexArrayObject {
    const { gl } = this;
    const vao = gl.createVertexArray();
    this.cleaners.push(() => gl.deleteVertexArray(vao));
    return vao;
  }

  program(vertex: string, fragment: string): WebGLProgram {
    const { gl } = this;
    const program = gl.createProgram();
    const sources = [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const;
    for (const [type, code] of sources) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? 'The shader has an error');
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'The program has an error');
    }
    this.cleaners.push(() => gl.deleteProgram(program));
    return program;
  }

  uniforms<Name extends string>(program: WebGLProgram, names: Name[]) {
    const entries = names.map((name) => [name, this.gl.getUniformLocation(program, name)]);
    return Object.fromEntries(entries) as Record<Name, WebGLUniformLocation | null>;
  }

  free(): void {
    while (this.cleaners.length) this.cleaners.pop()!();
  }
}
