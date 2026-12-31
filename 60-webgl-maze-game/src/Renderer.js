import { createMesh, createProgram, createTarget } from './gl.js';
import { MOON, TILE } from './lightmap.js';
import { lookAlong, multiply, perspective, place } from './mat4.js';
import * as models from './models.js';
import blurFragment from './shaders/blur.frag?raw';
import dustFragment from './shaders/dust.frag?raw';
import dustVertex from './shaders/dust.vert?raw';
import finalFragment from './shaders/final.frag?raw';
import flameFragment from './shaders/flame.frag?raw';
import flameVertex from './shaders/flame.vert?raw';
import ghostFragment from './shaders/ghost.frag?raw';
import ghostVertex from './shaders/ghost.vert?raw';
import leafFragment from './shaders/leaf.frag?raw';
import leafVertex from './shaders/leaf.vert?raw';
import screenVertex from './shaders/screen.vert?raw';
import skyFragment from './shaders/sky.frag?raw';
import stoneFragment from './shaders/stone.frag?raw';
import stoneVertex from './shaders/stone.vert?raw';
import thingFragment from './shaders/thing.frag?raw';
import thingVertex from './shaders/thing.vert?raw';
import { createStones } from './stones.js';

const COLORS = {
  key: [1.6, 1, 0.35], wander: [0.35, 0.75, 1.1], hunt: [1.3, 0.25, 0.2], flee: [0.7, 0.7, 0.9]
};

export class Renderer {
  constructor(gl) {
    this.gl = gl;
    this.stone = createProgram(gl, stoneVertex, stoneFragment);
    this.leaf = createProgram(gl, leafVertex, leafFragment);
    this.thing = createProgram(gl, thingVertex, thingFragment);
    this.flame = createProgram(gl, flameVertex, flameFragment);
    this.ghost = createProgram(gl, ghostVertex, ghostFragment);
    this.dust = createProgram(gl, dustVertex, dustFragment);
    this.sky = createProgram(gl, screenVertex, skyFragment);
    this.blur = createProgram(gl, screenVertex, blurFragment);
    this.final = createProgram(gl, screenVertex, finalFragment);
    this.stones = createStones(gl);
    const build = (shape) => createMesh(gl, shape.lists);
    this.meshes = {
      key: build(models.key()), bottle: build(models.bottle()), torch: build(models.torch()),
      lantern: build(models.lantern()), gate: build(models.gate(TILE, 2.8)),
      portal: build(models.portal(TILE)), ghost: build(models.ghost())
    };
    this.screen = createMesh(gl, [[[-1, -1, 3, -1, -1, 3], 2]]);
    this.empty = gl.createVertexArray();
  }

  resize(width, height) {
    if (this.width === width && this.height === height) return;
    Object.assign(this, { width, height });
    this.targets?.forEach((target) => target.delete());
    const { gl } = this;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.targets = [createTarget(gl, width, height, samples), ...[2, 4, 8, 16].map((part) =>
      createTarget(gl, Math.ceil(width / part), Math.ceil(height / part)))];
  }

  // The eight strongest lights near us: keys and ghosts
  collectLights(game, eye) {
    const list = [
      ...game.keys.map((key) => ({ at: [key.x * TILE, 1.25, key.y * TILE], color: COLORS.key, w: 1 })),
      ...game.ghosts.map((ghost) => ({
        at: [ghost.x * TILE, 1.3, ghost.y * TILE], color: COLORS[ghost.state], w: 1.5
      }))
    ].map((light) => ({ ...light, far: Math.hypot(light.at[0] - eye[0], light.at[2] - eye[2]) }))
      .sort((a, b) => a.far - b.far).slice(0, 8);
    const lights = new Float32Array(32);
    const lightColors = new Float32Array(24);
    list.forEach(({ at, color, w }, i) => {
      lights.set([...at, w], i * 4);
      lightColors.set(color, i * 3);
    });
    return { lights, lightColors };
  }

  draw(game, time) {
    const { gl, meshes } = this;
    const { level, player } = game;
    const { eye } = player;
    const view = lookAlong(eye, player.way);
    const projection = perspective(70, this.width / this.height, 0.05, 200);
    const [sin, cos] = [Math.sin(player.yaw), Math.cos(player.yaw)];

    // The lantern swings a bit, and its light gets weak when the oil runs out
    const swing = Math.sin(player.steps * Math.PI) * 0.02;
    const flicker = 0.94 + 0.06 * Math.sin(time * 11) * Math.sin(time * 7.3);
    const power = (0.4 + 2.3 * Math.min(1, player.oil * 3) + game.flash * 20) * flicker;
    const lamp = [
      eye[0] + cos * 0.3 - sin * 0.35, eye[1] - 0.25 + swing, eye[2] - sin * 0.3 - cos * 0.35
    ];
    const shared = {
      eye, view, projection, matrix: multiply(projection, view), time, lamp,
      lampColor: [1.3, 0.78, 0.36].map((v) => v * power), moon: MOON, world: level.world,
      lightMap: level.lightMap, stones: this.stones, right: [cos, 0, -sin], pixels: this.height,
      ...this.collectLights(game, eye)
    };

    this.targets[0].use();
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    this.stone(shared);
    level.walls.draw();
    gl.disable(gl.CULL_FACE);
    this.leaf(shared);
    level.leaves.draw(level.leafCount);
    this.drawThings(game, shared, time);
    this.sky(shared);
    this.screen.draw();

    // Everything that glows and isn't solid. Far ghosts first
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.flame(shared);
    level.flames.draw(level.torches.length);
    const far = (ghost) => Math.hypot(ghost.x - player.x, ghost.y - player.y);
    for (const ghost of [...game.ghosts].sort((a, b) => far(b) - far(a))) {
      const high = 0.12 + Math.sin(time * 1.6 + ghost.seed) * 0.08;
      this.ghost({
        ...shared, seed: ghost.seed, tint: COLORS[ghost.state],
        strength: ghost.state === 'flee' ? 0.35 : 1,
        model: place([ghost.x * TILE, high, ghost.y * TILE], ghost.turn)
      });
      meshes.ghost.draw();
    }
    this.dust(shared);
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.POINTS, 0, 260);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    // The lantern comes last and in front of everything, so it never gets stuck in a wall
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const hand = [0, 1, 2].map((i) => eye[i] + shared.right[i] * 0.25 + player.way[i] * 0.52);
    hand[1] += -0.36 + swing;
    this.thing({
      ...shared, glow: Math.min(1, power / 2.5), model: place(hand, player.yaw, 0.62, swing * 4),
      lamp: [hand[0], hand[1] + 0.35, hand[2]], lampColor: [0.12, 0.08, 0.04]
    });
    meshes.lantern.draw();
    this.finish(game, time);
  }

  drawThings(game, shared, time) {
    const { gl, meshes } = this;
    const { level } = game;
    const { maze } = level;
    const put = (mesh, model, glow = 1) => {
      this.thing({ ...shared, model, glow });
      mesh.draw();
    };
    level.torches.forEach(({ place: at, turn }) => put(meshes.torch, place(at, turn, 1, 0.25)));
    game.keys.forEach(({ x, y }) => put(meshes.key,
      place([x * TILE, 1.25 + Math.sin(time * 2 + x) * 0.07, y * TILE], time * 1.8, 1.25)));
    game.bottles.forEach(({ x, y }) => put(meshes.bottle, place([x * TILE, 0, y * TILE], x)));
    const turn = maze.gateTurned ? Math.PI / 2 : 0;
    const [gx, gy] = maze.gate.map((v) => (v + 0.5) * TILE);
    put(meshes.gate, place([gx, game.gate * 2.75, gy], turn));

    // The light at the end stands at the far side of the last tile
    const [ex, ey] = maze.exit;
    const [dx, dy] = [ex - maze.gate[0], ey - maze.gate[1]];
    put(meshes.portal, place([(ex + 0.5 + dx * 0.49) * TILE, 0, (ey + 0.5 + dy * 0.49) * TILE],
      Math.atan2(-dx, -dy)), 0.8 + Math.sin(time * 1.3) * 0.15);
    gl.bindVertexArray(null);
  }

  // Bright places get a glow, and then everything goes to the screen
  finish(game, time) {
    const { gl, targets } = this;
    targets[0].finish();
    gl.disable(gl.DEPTH_TEST);
    for (let i = 1; i < targets.length; i += 1) {
      const from = targets[i - 1];
      targets[i].use();
      this.blur({
        image: from.texture, pixel: [1 / from.width, 1 / from.height], low: i === 1 ? 0.55 : 0
      });
      this.screen.draw();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    this.final({
      image: targets[0].texture, glow1: targets[2].texture, glow2: targets[3].texture,
      glow3: targets[4].texture, time, hurt: game.hurt, flash: game.flash, fade: game.fade,
      cold: game.cold
    });
    this.screen.draw();
  }
}
