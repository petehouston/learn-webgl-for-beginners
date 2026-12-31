import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');

const files = ['wood-color', 'bricks-color', 'grass-color', 'tiles-color', 'rust-color'];
const size = 512;
const levels = Math.log2(size) + 1;

const stack = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY, stack);
gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, size, size, files.length);
await Promise.all(files.map(async (file, layer) => {
  const blob = await (await fetch(`/textures/${file}.webp`)).blob();
  const picture = await createImageBitmap(blob, {
    resizeWidth: size, resizeHeight: size, imageOrientation: 'flipY'
  });
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size, size, 1,
    gl.RGBA, gl.UNSIGNED_BYTE, picture);
}));
gl.generateMipmap(gl.TEXTURE_2D_ARRAY);

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
uniform mat4 camera;
uniform mat4 model;
out vec2 spot;
out vec3 direction;
void main() {
  gl_Position = camera * model * vec4(position, 1.0);
  spot = uv;
  direction = mat3(model) * normal;
}`, `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 spot;
in vec3 direction;
uniform sampler2DArray stack;
uniform float layer;
out vec4 color;
void main() {
  float light = 0.68 + 0.38 * dot(normalize(direction), normalize(vec3(0.4, 0.8, 0.7)));
  color = vec4(texture(stack, vec3(spot, layer)).rgb * light, 1.0);
}`);
const u = getUniforms(gl, program);
const cube = createMesh(gl, box(1, 1, 1));
gl.enable(gl.DEPTH_TEST);

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.16, 0.17, 0.24, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  const view = multiply(translation(0, 0, -9), rotationX(0.35));
  const camera = multiply(perspective(35, aspect, 0.1, 100), view);
  gl.uniformMatrix4fv(u.camera, false, camera);
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 6; i += 1) {
      const place = translation((i - 2.5) * 1.45, (1 - row) * 1.5, 0);
      const turn = rotationY(time * 0.6 + i * 0.5 + row);
      gl.uniformMatrix4fv(u.model, false, multiply(place, turn));
      gl.uniform1f(u.layer, (i + row * 2) % files.length);
      cube.draw();
    }
  }
});
