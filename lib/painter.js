import { createProgram } from './program.js';
import { getUniforms } from './uniforms.js';

// Draws meshes in one color with a simple light from above
export function createPainter(gl) {
  const program = createProgram(gl, `#version 300 es
    layout(location = 0) in vec3 position;
    layout(location = 1) in vec3 normal;
    uniform mat4 projection;
    uniform mat4 view;
    uniform mat4 model;
    out vec3 direction;
    void main() {
      gl_Position = projection * view * model * vec4(position, 1.0);
      direction = transpose(inverse(mat3(model))) * normal;
    }`, `#version 300 es
    precision highp float;
    in vec3 direction;
    uniform vec3 tint;
    out vec4 color;
    void main() {
      vec3 n = normalize(direction);
      float sun = max(dot(n, normalize(vec3(0.5, 0.8, 0.6))), 0.0);
      vec3 sky = mix(vec3(0.42, 0.4, 0.45), vec3(0.55, 0.6, 0.7), n.y * 0.5 + 0.5);
      color = vec4(tint * (sky + sun * 0.55), 1.0);
    }`);
  const u = getUniforms(gl, program);

  return {
    begin(projection, view, background) {
      if (background) {
        gl.clearColor(...background, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.useProgram(program);
      gl.uniformMatrix4fv(u.projection, false, projection);
      gl.uniformMatrix4fv(u.view, false, view);
    },
    draw(mesh, model, tint) {
      gl.uniformMatrix4fv(u.model, false, model);
      gl.uniform3fv(u.tint, tint);
      mesh.draw();
    }
  };
}
