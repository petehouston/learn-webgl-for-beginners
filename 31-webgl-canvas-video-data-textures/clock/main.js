import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { plane, torus } from '/lib/shapes.js';
import { createTexture } from '/lib/texture.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

const paper = document.createElement('canvas');
paper.width = 512;
paper.height = 512;
const pen = paper.getContext('2d');

function hand(turn, length, width, color) {
  pen.save();
  pen.rotate(turn * Math.PI * 2);
  pen.lineWidth = width;
  pen.strokeStyle = color;
  pen.beginPath();
  pen.moveTo(0, 30);
  pen.lineTo(0, -length);
  pen.stroke();
  pen.restore();
}

function paintClock(date) {
  pen.setTransform(1, 0, 0, 1, 256, 256);
  pen.fillStyle = '#fff8ea';
  pen.fillRect(-256, -256, 512, 512);
  pen.fillStyle = '#34344a';
  pen.font = '700 52px Georgia, serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  for (let i = 1; i <= 12; i += 1) {
    const a = (i / 6) * Math.PI;
    pen.fillText(i, Math.sin(a) * 196, -Math.cos(a) * 196);
  }
  pen.lineCap = 'round';
  const seconds = date.getSeconds();
  const minutes = date.getMinutes() + seconds / 60;
  hand((date.getHours() + minutes / 60) / 12, 105, 16, '#34344a');
  hand(minutes / 60, 158, 10, '#34344a');
  hand(seconds / 60, 172, 4, '#e2574c');
}

paintClock(new Date());
const face = createTexture(gl, paper);
let shown = new Date().getSeconds();

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 2) in vec2 uv;
uniform mat4 matrix;
out vec2 spot;
void main() {
  gl_Position = matrix * vec4(position, 1.0);
  spot = uv;
}`, `#version 300 es
precision highp float;
in vec2 spot;
uniform sampler2D face;
out vec4 color;
void main() {
  if (distance(spot, vec2(0.5)) > 0.5) discard;
  color = texture(face, spot);
}`);
const u = getUniforms(gl, program);
const dial = createMesh(gl, plane(2, 2));
const rim = createMesh(gl, torus(1.04, 0.13));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const now = new Date();
  if (now.getSeconds() !== shown) {
    shown = now.getSeconds();
    paintClock(now);
    gl.bindTexture(gl.TEXTURE_2D, face);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  const lens = perspective(35, aspect, 0.1, 100);
  const view = multiply(translation(0, 0, -4.6), rotationY(Math.sin(time * 0.8) * 0.55));
  const wall = rotationX(Math.PI / 2);
  painter.begin(lens, view, [0.45, 0.65, 0.66]);
  painter.draw(rim, wall, [0.7, 0.42, 0.28]);
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, face);
  gl.uniformMatrix4fv(u.matrix, false, multiply(lens, view, wall));
  dial.draw();
});
