import { createProgram } from './program.js';
import { fitCanvas } from './canvas.js';

// A small sketch pad: collects triangles and draws them all at once.
// The canvas is `height` units high, and 0, 0 is in the middle.
export function createSketch(gl, height = 6) {
  const program = createProgram(gl, `#version 300 es
    layout(location = 0) in vec2 position;
    layout(location = 3) in vec3 tint;
    uniform vec2 scale;
    out vec3 mixed;
    void main() {
      gl_Position = vec4(position * scale, 0.0, 1.0);
      mixed = tint;
    }`, `#version 300 es
    precision highp float;
    in vec3 mixed;
    out vec4 color;
    void main() {
      color = vec4(mixed, 1.0);
    }`);
  const scale = gl.getUniformLocation(program, 'scale');
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 20, 8);
  gl.bindVertexArray(null);
  let data = [];

  const sketch = {
    polygon(points, tint) {
      for (let i = 1; i < points.length - 1; i += 1) {
        for (const p of [points[0], points[i], points[i + 1]]) {
          data.push(p[0], p[1], ...tint);
        }
      }
    },
    line(a, b, tint, width = 0.05) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const x = ((a[1] - b[1]) / l) * width * 0.5;
      const y = ((b[0] - a[0]) / l) * width * 0.5;
      sketch.polygon(
        [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]],
        tint
      );
    },
    arrow(a, b, tint, width = 0.07) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.001) return;
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const head = Math.min(l, width * 4);
      const neck = [b[0] - d[0] * head, b[1] - d[1] * head];
      const wing = head * 0.55;
      sketch.line(a, neck, tint, width);
      sketch.polygon(
        [b, [neck[0] - d[1] * wing, neck[1] + d[0] * wing],
          [neck[0] + d[1] * wing, neck[1] - d[0] * wing]],
        tint
      );
    },
    disk(center, radius, tint, from = 0, to = Math.PI * 2) {
      const points = [center];
      for (let i = 0; i <= 40; i += 1) {
        const angle = from + ((to - from) * i) / 40;
        points.push([
          center[0] + Math.cos(angle) * radius,
          center[1] + Math.sin(angle) * radius
        ]);
      }
      sketch.polygon(points, tint);
    },
    grid(tint) {
      for (let i = -12; i <= 12; i += 1) {
        sketch.line([i, -12], [i, 12], tint, i ? 0.015 : 0.04);
        sketch.line([-12, i], [12, i], tint, i ? 0.015 : 0.04);
      }
    },
    // Draws everything that was collected
    show(background) {
      const aspect = fitCanvas(gl);
      gl.clearColor(...background, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform2f(scale, 2 / height / aspect, 2 / height);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 5);
      data = [];
    },
    toWorld(event) {
      const box = gl.canvas.getBoundingClientRect();
      const unit = height / box.height;
      return [
        (event.clientX - box.left - box.width / 2) * unit,
        (box.height / 2 - event.clientY + box.top) * unit,
        0
      ];
    }
  };
  return sketch;
}
