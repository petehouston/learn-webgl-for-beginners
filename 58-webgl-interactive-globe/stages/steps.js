import { Camera } from '../src/Camera.js';
import { toPoint } from '../src/geo.js';
import { createProgram } from '../src/gl.js';
import { Globe } from '../src/Globe.js';
import vertex from '../src/shaders/earth.vert?raw';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const globe = new Globe(gl);
await globe.load(() => {});
const plain = createProgram(gl, vertex, `#version 300 es
precision highp float;
uniform sampler2D day;
in vec2 spot;
out vec4 color;
void main() { color = vec4(texture(day, spot).rgb, 1.0); }`);

const camera = new Camera({ addEventListener() {}, clientWidth: 250, clientHeight: 240 });
Object.assign(camera, { lat: 28, lon: 30, distance: 4.3 });
const sun = toPoint(-10, 122);
function draw() {
  requestAnimationFrame(draw);
  camera.update(0);
  gl.enable(gl.SCISSOR_TEST);
  for (let i = 0; i < 4; i += 1) {
    gl.viewport(i * 250, 40, 250, 240);
    gl.scissor(i * 250, 40, 250, 240);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (i === 0) {
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      plain({ matrix: camera.matrix, radius: 1, day: globe.maps.day });
      globe.ball.draw();
      continue;
    }
    globe.shown = { lights: i > 1 ? 1 : 0, clouds: i > 2 ? 1 : 0, borders: 0 };
    globe.drawGround(camera, sun, 0);
  }
}
draw();
