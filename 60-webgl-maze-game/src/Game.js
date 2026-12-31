import { Ghost } from './Ghost.js';
import { Level } from './Level.js';
import { LEVELS } from './levels.js';
import { Player } from './Player.js';

const middle = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });

// The rules
export class Game {
  constructor(gl, controls, sound, ui) {
    Object.assign(this, { gl, controls, sound, ui, state: 'menu', number: 0, fade: 1 });
    this.load(0);
  }

  load(number) {
    this.level?.delete(this.gl);
    this.number = number;
    this.level = new Level(this.gl, LEVELS[number]);
    const { maze } = this.level;
    this.player = new Player(maze);
    this.keys = maze.keys.map(middle);
    this.bottles = maze.bottles.map(middle);
    this.ghosts = maze.ghosts.map((tile) => new Ghost(maze, tile, this.level.random));
    this.trail = [];
    Object.assign(this, { time: 0, gate: 0, flash: 0, hurt: 0, cold: 0, beat: 0, fade: 0 });
    this.closed = (x, y) => this.gate < 0.7 && x === maze.gate[0] && y === maze.gate[1];
  }

  start(number) {
    this.load(number);
    this.state = 'play';
    this.controls.flare = false;
    const { keys } = LEVELS[number];
    this.ui.say(number === 0
      ? `Find ${keys} keys to open the gate. Keys hum, so listen.`
      : `${LEVELS[number].name}: ${keys} keys.`);
  }

  update(delta) {
    this.fade = Math.min(1, this.fade + delta * 1.4);
    this.flash *= Math.exp(-3.2 * delta);
    this.hurt *= Math.exp(-2.2 * delta);
    if (this.state !== 'play') {
      if (this.state === 'menu') this.player.yaw += delta * 0.12;
      return;
    }
    const { controls, player, sound } = this;
    this.time += delta;
    player.update(delta, controls, this.closed);
    if (player.stepped) sound.step(player.pace);
    const last = this.trail.at(-1);
    if (!last || Math.hypot(last.x - player.x, last.y - player.y) > 0.4) {
      this.trail.push({ x: player.x, y: player.y });
    }
    if (controls.flare) this.useFlare();
    controls.flare = false;
    this.collect();
    this.updateGhosts(delta);
    if (!this.keys.length) this.gate = Math.min(1, this.gate + delta * 0.6);
    const [ex, ey] = this.level.maze.exit;
    if (player.tile[0] === ex && player.tile[1] === ey) this.win();
    this.ui.update(this);
  }

  near(thing, reach = 0.36) {
    return Math.hypot(thing.x - this.player.x, thing.y - this.player.y) < reach;
  }

  collect() {
    const key = this.keys.find((thing) => this.near(thing));
    if (key) {
      this.keys.splice(this.keys.indexOf(key), 1);
      this.sound.play(this.keys.length ? 'key' : 'gate');
      const left = this.keys.length;
      if (left) this.ui.say(`${left} more ${left === 1 ? 'key' : 'keys'}`);
      else this.ui.say('The gate is open. Look for the blue light.');
    }
    const bottle = this.bottles.find((thing) => this.near(thing));
    if (bottle && this.player.oil < 0.95) {
      this.bottles.splice(this.bottles.indexOf(bottle), 1);
      this.player.oil = Math.min(1, this.player.oil + 0.45);
      this.sound.play('oil');
    }
    const nearest = (list) => [...list].sort((a, b) =>
      Math.hypot(a.x - this.player.x, a.y - this.player.y)
      - Math.hypot(b.x - this.player.x, b.y - this.player.y))[0];
    this.sound.place('key', this.player, nearest(this.keys), 6, 0.05);
    this.sound.place('ghost', this.player, nearest(this.ghosts), 7, 0.22);
  }

  // A short, bright light. It costs oil, and ghosts run from it
  useFlare() {
    const { player } = this;
    if (player.oil < 0.2) {
      this.ui.say('Not enough oil');
      return;
    }
    player.oil -= 0.2;
    this.flash = 1;
    this.sound.play('flare');
    for (const ghost of this.ghosts) {
      if (ghost.sees && this.near(ghost, 4.5)) ghost.scare();
    }
  }

  updateGhosts(delta) {
    let danger = 0;
    for (const ghost of this.ghosts) {
      const before = ghost.state;
      const caught = ghost.update(delta, this.player, this.closed);
      if (ghost.state === 'hunt') {
        if (before !== 'hunt') this.sound.play('hunt');
        danger = 1;
      }
      if (caught) this.hit(ghost);
    }
    this.cold += (danger - this.cold) * (1 - Math.exp(-2.5 * delta));
    this.beat -= delta;
    if (danger && this.beat <= 0) {
      this.sound.play('heart');
      this.beat = 0.75;
    }
  }

  hit(ghost) {
    const { player } = this;
    player.hearts -= 1;
    player.safe = 3;
    this.hurt = 1;
    this.sound.play('hit');
    ghost.scare();
    if (player.hearts > 0) return;
    this.state = 'lost';
    this.finish('lost');
  }

  win() {
    this.state = 'won';
    this.finish('won');
  }

  finish(result) {
    this.sound.quiet();
    this.sound.play(result);
    this.ui.showEnd(this, result);
  }
}
