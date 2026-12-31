import { fitCanvas } from '/lib/canvas.js';
import { createFont } from '/lib/font.js';
import { startLoop } from '/lib/loop.js';
import { multiply, rotationX, rotationY, scaling, translation } from '/lib/mat4.js';
import { createMaterial } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { perspective } from '/lib/projection.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const font = createFont(gl, { family: 'Georgia, serif' });

const material = createMaterial(gl, `
uniform sampler2D font;
uniform vec3 tint;
uniform float kind;
void main() {
  float d = texture(font, spot).r;
  float w = fwidth(d) * 0.75;
  float letter = smoothstep(0.5 - w, 0.5 + w, d);
  if (kind < 0.5) letter = smoothstep(0.35, 0.65, d);             // like a blurry picture
  vec4 paint = vec4(tint, 1.0) * letter;
  if (kind > 1.5) {                                                // outline and shadow
    float border = smoothstep(0.24 - w, 0.24 + w, d);
    float shadow = smoothstep(0.1, 0.6, texture(font, spot + vec2(-0.004, -0.004)).r) * 0.45;
    paint = mix(vec4(0.16, 0.15, 0.32, 1.0) * border, vec4(tint, 1.0), letter);
    paint += vec4(0.0, 0.0, 0.0, shadow) * (1.0 - paint.a);
  }
  color = paint;
}`);

const lines = [
  { mesh: createMesh(gl, font.layout('Blurry')), y: 1.15, kind: 0, tint: [0.35, 0.33, 0.45] },
  { mesh: createMesh(gl, font.layout('Sharp')), y: -0.1, kind: 1, tint: [0.2, 0.2, 0.38] },
  { mesh: createMesh(gl, font.layout('Outlined')), y: -1.4, kind: 2, tint: [1, 0.72, 0.28] }
];

startLoop((time) => {
  const aspect = fitCanvas(gl);
  gl.clearColor(0.95, 0.9, 0.82, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const near = 4.4 + Math.cos(time * 0.9) * 1.3;
  const turn = rotationY(Math.sin(time * 0.9) * 0.6);
  const view = multiply(translation(0, 0, -near), rotationX(-0.15), turn);
  const projection = perspective(50, aspect, 0.1, 50);
  material.use({ projection, view }, { font: font.texture });
  for (const { mesh, y, kind, tint } of lines) {
    material.draw(mesh, multiply(translation(0, y, 0), scaling(1.15)), { kind, tint });
  }
});
