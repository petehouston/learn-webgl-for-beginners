import { createProgram } from './program.js';

// Runs a fragment shader on every pixel of the canvas
export function play(canvas, fragmentSource) {
  const gl = canvas.getContext('webgl2');
  const program = createProgram(gl, `#version 300 es
    void main() {
      vec2 corner = vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0;
      gl_Position = vec4(corner, 0.0, 1.0);
    }`, fragmentSource);
  const size = gl.getUniformLocation(program, 'size');
  const time = gl.getUniformLocation(program, 'time');

  function frame(now) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
