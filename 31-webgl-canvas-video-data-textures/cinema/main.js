import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createPainter } from '/lib/painter.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { box, cylinder, plane } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const painter = createPainter(gl);

const video = document.createElement('video');
video.src = '/video/waves.webm';
video.muted = true;
video.loop = true;
video.playsInline = true;

const film = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, film);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0,
  gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 30, 255]));
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

// Copy a new picture only when the video has one
function onFrame() {
  gl.bindTexture(gl.TEXTURE_2D, film);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  video.requestVideoFrameCallback(onFrame);
}
video.requestVideoFrameCallback(onFrame);
video.play();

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
uniform sampler2D film;
out vec4 color;
void main() {
  vec3 paint = texture(film, spot).rgb;
  float line = 0.9 + 0.1 * sin(spot.y * 700.0);        // the lines of an old TV
  vec2 edge = smoothstep(0.0, 0.05, spot) * smoothstep(0.0, 0.05, 1.0 - spot);
  color = vec4(paint * line * (0.35 + 0.65 * edge.x * edge.y), 1.0);
}`);
const u = getUniforms(gl, program);

const screen = createMesh(gl, plane(2.4, 1.35));
const cabinet = createMesh(gl, box(2.9, 1.9, 0.9));
const leg = createMesh(gl, cylinder(0.05, 0.08, 0.7, 12));
const floor = createMesh(gl, plane(12, 9));
const knob = createMesh(gl, cylinder(0.07, 0.07, 0.1, 20));

startLoop((time) => {
  const aspect = fitCanvas(gl);
  const lens = perspective(38, aspect, 0.1, 100);
  const turn = multiply(rotationX(0.1), rotationY(Math.sin(time * 0.7) * 0.5));
  const view = multiply(translation(0, -0.15, -5.4), turn);
  painter.begin(lens, view, [0.93, 0.72, 0.55]);
  painter.draw(floor, translation(0, -1.6, 0), [0.6, 0.36, 0.33]);
  painter.draw(cabinet, translation(0, 0, 0), [0.55, 0.32, 0.22]);
  for (const x of [-1.1, 1.1]) {
    for (const z of [-0.3, 0.3]) {
      painter.draw(leg, translation(x, -1.27, z), [0.3, 0.2, 0.18]);
    }
  }
  for (const x of [0.75, 1.02]) {
    const place = multiply(translation(x, -0.81, 0.48), rotationX(Math.PI / 2));
    painter.draw(knob, place, [0.92, 0.78, 0.5]);
  }

  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, film);
  const front = multiply(translation(0, 0.1, 0.455), rotationX(Math.PI / 2));
  gl.uniformMatrix4fv(u.matrix, false, multiply(lens, view, front));
  screen.draw();
});
