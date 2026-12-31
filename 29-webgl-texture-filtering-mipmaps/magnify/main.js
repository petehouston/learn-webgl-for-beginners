import { fitCanvas } from '/lib/canvas.js';
import { hex } from '/lib/color.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { getUniforms } from '/lib/uniforms.js';
import { startLoop } from '/lib/loop.js';

const gl = document.querySelector('#canvas').getContext('webgl2');

const picture = `
..kkkkkk....
.krrrrrrk...
krrrwwrrrk..
krrwwwwrrk..
krrrwwrrrrk.
krwrrrrwwrk.
krrrrrrwwrk.
.kkkkkkkkk..
..kssksssk..
..kssssssk..
..kssssssk..
...kkkkkk...`.trim().split('\n');
const palette = {
  '.': [0, 0, 0, 0], k: hex('#3a2436'), r: hex('#e5484d'),
  w: hex('#fff4e2'), s: hex('#f6d3a8')
};

const width = picture[0].length;
const pixels = new Uint8Array(width * picture.length * 4);
picture.toReversed().forEach((line, y) => {
  [...line].forEach((letter, x) => {
    const [r, g, b, a = 1] = palette[letter];
    pixels.set([r * 255, g * 255, b * 255, a * 255], (y * width + x) * 4);
  });
});

function createSprite(filter) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const height = picture.length;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0,
    gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}
const sprites = [createSprite(gl.NEAREST), createSprite(gl.LINEAR)];

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec2 position;
uniform vec2 center;
uniform float aspect;
out vec2 spot;
void main() {
  spot = position;
  vec2 p = (position - 0.5) * 1.6 + center;
  gl_Position = vec4(p.x / aspect, p.y, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
in vec2 spot;
uniform sampler2D sprite;
out vec4 color;
void main() {
  vec4 paint = texture(sprite, spot);
  color = vec4(mix(vec3(0.55, 0.78, 0.72), paint.rgb, paint.a), 1.0);
}`);
const u = getUniforms(gl, program);
const square = createMesh(gl, {
  position: [0, 0, 1, 0, 0, 1, 1, 1], indices: [0, 1, 3, 0, 3, 2]
}, { position: 2 });

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.55, 0.78, 0.72, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.aspect, aspect);
  sprites.forEach((texture, i) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2f(u.center, i ? 0.88 : -0.88, Math.abs(Math.sin(time * 3 + i)) * 0.08);
    square.draw();
  });
});
