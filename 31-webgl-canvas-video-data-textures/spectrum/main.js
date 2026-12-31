import { fitCanvas } from '/lib/canvas.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, translation } from '/lib/mat4.js';
import { createMesh } from '/lib/mesh.js';
import { createProgram } from '/lib/program.js';
import { perspective } from '/lib/projection.js';
import { plane } from '/lib/shapes.js';
import { getUniforms } from '/lib/uniforms.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const width = 128;
const rows = 128;

const levels = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, levels);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, width, rows);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

const program = createProgram(gl, `#version 300 es
layout(location = 0) in vec3 position;
layout(location = 2) in vec2 uv;
uniform mat4 matrix;
uniform sampler2D levels;
uniform float now;
out float level;
out float age;
void main() {
  age = 1.0 - uv.y;
  level = texture(levels, vec2(abs(uv.x - 0.5) * 2.0, now - age * 0.98)).r;
  gl_Position = matrix * vec4(position + vec3(0.0, level * 1.5, 0.0), 1.0);
}`, `#version 300 es
precision highp float;
in float level;
in float age;
out vec4 color;
void main() {
  vec3 low = vec3(0.13, 0.12, 0.34);
  vec3 high = mix(vec3(0.95, 0.3, 0.5), vec3(1.0, 0.82, 0.4), level);
  vec3 paint = mix(low, high, smoothstep(0.02, 0.6, level));
  color = vec4(mix(paint, vec3(0.06, 0.05, 0.16), age * age), 1.0);
}`);
const u = getUniforms(gl, program);
const land = createMesh(gl, plane(7, 7, 160, 160));
gl.enable(gl.DEPTH_TEST);

const values = new Uint8Array(width);
let analyser;
canvas.addEventListener('click', async () => {
  if (analyser) return;
  const audio = new AudioContext();
  const player = new Audio('/sounds/music.mp3');
  player.loop = true;
  analyser = new AnalyserNode(audio, { fftSize: width * 2 });
  audio.createMediaElementSource(player).connect(analyser).connect(audio.destination);
  await player.play();
});

// Without music, a few waves
function invent(time) {
  for (let i = 0; i < width; i += 1) {
    const beat = Math.exp(-((time * 2) % 1) * 4) * Math.exp(-i / 9);
    const hum = Math.max(0, Math.sin(i * 0.22 - time * 2.2)) * Math.exp(-i / 60);
    const high = Math.exp(-(((i - 70 - Math.sin(time) * 25) / 7) ** 2));
    values[i] = Math.min(255, (beat * 0.9 + hum * 0.4 + high * 0.45) * 255);
  }
}

let row = 0;
startLoop((time) => {
  const aspect = fitCanvas(gl);
  if (analyser) analyser.getByteFrequencyData(values);
  else invent(time);
  row = (row + 1) % rows;
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, width, 1, gl.RED, gl.UNSIGNED_BYTE, values);

  gl.clearColor(0.06, 0.05, 0.16, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform1f(u.now, (row + 0.5) / rows);
  const turn = multiply(rotationX(0.55), rotationY(Math.sin(time * 0.3) * 0.3));
  const view = multiply(translation(0, -0.5, -6.2), turn);
  gl.uniformMatrix4fv(u.matrix, false, multiply(perspective(45, aspect, 0.1, 100), view));
  land.draw();
});
