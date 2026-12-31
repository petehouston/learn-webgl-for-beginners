import { drawInto } from './framebuffer.js';
import { createProgram } from './program.js';
import { getUniforms } from './uniforms.js';

const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;
const start = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
`;

// An effect reads textures and draws over the whole target
export function createEffect(gl, source) {
  const program = createProgram(gl, vertex, start + source);
  const uniforms = getUniforms(gl, program);
  const empty = gl.createVertexArray();

  return function run(target, values) {
    drawInto(gl, target);
    gl.useProgram(program);
    gl.bindVertexArray(empty);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    let unit = 0;
    for (const [name, value] of Object.entries(values)) {
      if (uniforms[name] === undefined) continue;
      if (value instanceof WebGLTexture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value);
        gl.uniform1i(uniforms[name], unit);
        unit += 1;
      } else if (typeof value === 'number') gl.uniform1f(uniforms[name], value);
      else gl[`uniform${value.length}fv`](uniforms[name], value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
