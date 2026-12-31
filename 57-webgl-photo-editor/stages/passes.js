import { Pipeline } from '../src/Pipeline.js';
import { createProgram } from '../src/gl.js';
import vertex from '../src/shaders/picture.vert?raw';

const gl = document.querySelector('#canvas').getContext('webgl2');
const pipeline = new Pipeline(gl);
const response = await fetch('/photos/lake.webp');
pipeline.setPhoto(await createImageBitmap(await response.blob()));
const line = (x, y, dx, dy) => Array.from({ length: 24 }, (_, i) => [x + dx * i, y + dy * i]);
pipeline.paint({ brush: 'lighten', radius: 0.08, strength: 0.7, points: line(0.2, 0.3, 0.024, 0) });
pipeline.paint({ brush: 'gray', radius: 0.06, strength: 0.7, points: line(0.1, 0.6, 0.012, 0.01) });
pipeline.paint({ brush: 'blur', radius: 0.07, strength: 0.7, points: line(0.6, 0.75, 0.012, 0) });

const show = createProgram(gl, vertex, `#version 300 es
precision highp float;
uniform sampler2D picture;
in vec2 uv;
out vec4 color;
void main() { color = vec4(texture(picture, uv).rgb, 1.0); }`);
[pipeline.photo, pipeline.soft, pipeline.mask].forEach(({ texture }, i) => {
  const left = (i * 320 + 8) / 480 - 1;
  pipeline.pass(show, null, { picture: texture }, [left, 1 - 12 / 130, 304 / 480, -203 / 130]);
});
