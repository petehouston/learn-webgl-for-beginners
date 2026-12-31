import { createProgram } from './program.js';
import { getUniforms } from './uniforms.js';

// attributes: [['place', 3], ['speed', 3]], the shader reads place and writes newPlace
export function createParticles(gl, { count, attributes, start, step }) {
  const size = attributes.reduce((sum, [, numbers]) => sum + numbers, 0);
  const program = createProgram(gl, step, `#version 300 es
    precision highp float;
    void main() {}`);
  const names = attributes.map(([name]) => `new${name[0].toUpperCase()}${name.slice(1)}`);
  gl.transformFeedbackVaryings(program, names, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);                                // link again, now with the names
  const uniforms = getUniforms(gl, program);

  // Two buffers with the same content, each with its own vertex array
  const sides = [0, 1].map(() => {
    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(start), gl.DYNAMIC_COPY);
    let offset = 0;
    attributes.forEach(([, numbers], location) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, numbers, gl.FLOAT, false, size * 4, offset * 4);
      offset += numbers;
    });
    return { buffer, vao };
  });
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  const feedback = gl.createTransformFeedback();
  let now = 0;

  return {
    count,

    // One step further: read from one buffer, write into the other one
    update(values) {
      gl.useProgram(program);
      for (const [name, value] of Object.entries(values)) {
        if (typeof value === 'number') gl.uniform1f(uniforms[name], value);
        else gl[`uniform${value.length}fv`](uniforms[name], value);
      }
      gl.enable(gl.RASTERIZER_DISCARD);                   // calculate only, draw nothing
      gl.bindVertexArray(sides[now].vao);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, feedback);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, sides[1 - now].buffer);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.endTransformFeedback();
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
      gl.disable(gl.RASTERIZER_DISCARD);
      now = 1 - now;
    },

    // Draw them with any program that has the same attributes
    draw() {
      gl.bindVertexArray(sides[now].vao);
      gl.drawArrays(gl.POINTS, 0, count);
    }
  };
}
