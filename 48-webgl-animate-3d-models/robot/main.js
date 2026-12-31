import { createPlayer, getBones } from '/lib/animation.js';
import { fitCanvas } from '/lib/canvas.js';
import { loadModel } from '/lib/gltf.js';
import { startLoop } from '/lib/loop.js';
import { translation } from '/lib/mat4.js';
import { createMaterial, standardVertex } from '/lib/material.js';
import { createMesh } from '/lib/mesh.js';
import { createOrbit } from '/lib/orbit.js';
import { perspective } from '/lib/projection.js';
import { cylinder } from '/lib/shapes.js';
import { normalize } from '/lib/vec3.js';

const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl2');
const orbit = createOrbit(canvas, {
  distance: 11.5, target: [0, 2.1, 0], pitch: 0.12, yaw: 0.5
});

const fragment = `
uniform vec3 tint;
uniform vec3 toLight;
void main() {
  vec3 n = normalize(facing);
  float sun = max(dot(n, toLight), 0.0);
  vec3 sky = mix(vec3(0.25, 0.18, 0.16), vec3(0.5, 0.58, 0.75), n.y * 0.5 + 0.5);
  float rim = pow(1.0 - max(dot(n, normalize(eye - place)), 0.0), 4.0) * 0.25;
  color = vec4(toScreen(tint * (sky + sun * 1.4) + rim), 1.0);
}`;
const skinnedVertex = standardVertex
  .replace('uniform mat4 model;', `layout(location = 4) in uvec4 joint;
layout(location = 5) in vec4 weight;
uniform mat4 bones[43];`)
  .replace('vec4 world = model *', `mat4 model =
    bones[joint.x] * weight.x + bones[joint.y] * weight.y +
    bones[joint.z] * weight.z + bones[joint.w] * weight.w;
  vec4 world = model *`);
const solid = createMaterial(gl, fragment);
const skinned = createMaterial(gl, fragment, skinnedVertex);

const robot = await loadModel(gl, '/models/robot.glb');
const player = createPlayer(robot);
const skins = robot.json.skins.map((_, i) => getBones(robot, i));

// Two more attributes for the parts with a skin
for (const { parts } of robot.nodes) {
  for (const { mesh, joints, weights } of parts.filter((part) => part.joints)) {
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, joints, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    const type = joints instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.UNSIGNED_SHORT;
    gl.vertexAttribIPointer(4, 4, type, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, weights, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }
}

const floor = createMesh(gl, cylinder(4, 4, 0.2, 72));
const show = ['Wave', 'Walking', 'Running', 'Jump', 'Dance', 'ThumbsUp'];
const label = document.createElement('p');
label.style.cssText = 'position:fixed;left:24px;top:14px;margin:0;font:700 26px sans-serif';
document.body.append(label);
canvas.addEventListener('click', () => next());

let turn = -1;
function next() {
  turn = (turn + 1) % show.length;
  player.play(show[turn], { fade: 0.35 });
  label.textContent = show[turn];
}
next();

let wait = 0;
gl.enable(gl.DEPTH_TEST);
startLoop((time, delta) => {
  wait += delta;
  if (wait > 1.6) {
    wait = 0;
    next();
  }
  player.update(delta);
  robot.root.update();

  const aspect = fitCanvas(gl);
  gl.clearColor(0.76, 0.86, 0.93, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const camera = {
    projection: perspective(32, aspect, 0.1, 100), view: orbit.update(delta), eye: orbit.eye
  };
  const toLight = normalize([0.5, 0.8, 0.7]);
  solid.use(camera, { toLight });
  solid.draw(floor, translation(0, -0.1, 0), { tint: [0.42, 0.28, 0.17] });
  for (const { parts, world, skin } of robot.nodes) {
    if (skin !== undefined) continue;
    for (const { mesh, material } of parts) solid.draw(mesh, world, { tint: material.tint });
  }
  skinned.use(camera, { toLight });
  for (const { parts, skin } of robot.nodes) {
    if (skin === undefined) continue;
    skinned.set({ bones: skins[skin]() });
    for (const { mesh, material } of parts) {
      skinned.set({ tint: material.tint });
      mesh.draw();
    }
  }
});
