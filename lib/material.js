import { createProgram } from './program.js';
import { getUniforms } from './uniforms.js';

export const standardVertex = `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;
out vec3 place;      // where is this point in the world?
out vec3 facing;     // in which direction does the surface look?
out vec2 spot;       // texture coordinates
void main() {
  vec4 world = model * vec4(position, 1.0);
  gl_Position = projection * view * world;
  place = world.xyz;
  facing = transpose(inverse(mat3(model))) * normal;
  spot = uv;
}`;

const start = `#version 300 es
precision highp float;
in vec3 place;
in vec3 facing;
in vec2 spot;
uniform vec3 eye;
out vec4 color;
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toScreen(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }
`;

export function createMaterial(gl, fragmentSource, vertexSource = standardVertex) {
  const program = createProgram(gl, vertexSource, start + fragmentSource);
  const uniforms = getUniforms(gl, program);
  const units = new Map();

  return {
    program,

    // A frame starts: camera is { projection, view, eye }
    use(camera, values = {}) {
      gl.useProgram(program);
      this.set({ ...camera, ...values });
    },

    draw(mesh, model, values = {}) {
      this.set({ model, ...values });
      mesh.draw();
    },

    // Finds the right uniform call for every value
    set(values) {
      for (const [name, value] of Object.entries(values)) {
        const at = uniforms[name];
        if (at === undefined) continue;
        if (typeof value === 'number') gl.uniform1f(at, value);
        else if (typeof value === 'boolean') gl.uniform1i(at, value);
        else if (value.length % 16 === 0) gl.uniformMatrix4fv(at, false, value);
        else if (value.length) gl[`uniform${value.length}fv`](at, value);
        else {
          // A texture, or { type, texture } for the special kinds
          if (!units.has(name)) units.set(name, units.size);
          gl.activeTexture(gl.TEXTURE0 + units.get(name));
          gl.bindTexture(value.type ?? gl.TEXTURE_2D, value.texture ?? value);
          gl.uniform1i(at, units.get(name));
        }
      }
    }
  };
}
