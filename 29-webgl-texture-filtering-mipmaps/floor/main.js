import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { translation, multiply, rotationX } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { plane } from '/lib/shapes.js';
import { loadTexture } from '/lib/texture.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const sharper = gl.getExtension('EXT_texture_filter_anisotropic');

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 2) in vec2 uv;
uniform mat4 matrix;
uniform float way;
out vec2 spot;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  spot = uv * vec2(3.0, 60.0) + vec2(0.0, way);
}`, `#version 300 es
precision highp float;
in vec2 spot;
uniform sampler2D picture;
out vec4 color;
void main() {
  color = texture(picture, spot);
}`);
const u = getUniforms(gl, program);

const strips = [];
for (const [filter, level] of [
  [gl.NEAREST, 1], [gl.LINEAR, 1], [gl.LINEAR_MIPMAP_LINEAR, 1], [gl.LINEAR_MIPMAP_LINEAR, 16]
]) {
  const texture = await loadTexture(gl, '/textures/tiles-color.webp', { repeat: true });
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  if (sharper && level > 1) {
    const max = gl.getParameter(sharper.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(level, max));
  }
  strips.push(texture);
}
const strip = createMesh(gl, plane(1.5, 30));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.75, 0.86, 0.94, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.way, time * 0.4);
  const view = multiply(rotationX(0.16), translation(0, -0.75, 0));
  const camera = multiply(perspective(40, aspect, 0.1, 100), view);
  strips.forEach((texture, i) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const place = translation((i - 1.5) * 1.56, 0, -16);
    gl.uniformMatrix4fv(u.matrix, false, multiply(camera, place));
    strip.draw();
  });
});
