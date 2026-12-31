const SPEED = { wander: 0.6, hunt: 1.55, flee: 2 };        // tiles per second

// It wanders around until it sees or hears us. Light hurts it
export class Ghost {
  constructor(maze, [x, y], random) {
    Object.assign(this, { maze, random, x: x + 0.5, y: y + 0.5, turn: random() * 6, state: 'wander' });
    this.memory = 0;                                       // seconds until it forgets us
    this.next = null;
    this.seed = random() * 100;
  }

  update(delta, player, closed) {
    const far = Math.hypot(player.x - this.x, player.y - this.y);
    const sees = far < 8 && this.maze.sees(this.x, this.y, player.x, player.y);
    this.sees = sees;
    if (this.state === 'flee') {
      this.memory -= delta;
      if (this.memory <= 0) this.change('wander');
    } else if ((sees || far < player.noise) && player.safe <= 0) {
      if (this.state !== 'hunt') this.change('hunt');
      this.memory = 4;
    } else if (this.state === 'hunt') {
      this.memory -= delta;
      if (this.memory <= 0) this.change('wander');
    }

    // Straight at us when nothing is in between, or else from tile to tile
    let goal = [player.x, player.y];
    if (this.state !== 'hunt' || !sees) {
      if (!this.next || Math.hypot(this.next[0] - this.x, this.next[1] - this.y) < 0.08) {
        this.next = this.chooseTile(player, closed);
      }
      goal = this.next;
    } else this.next = null;
    const [dx, dy] = [goal[0] - this.x, goal[1] - this.y];
    const length = Math.hypot(dx, dy) || 1;
    const step = Math.min(length, SPEED[this.state] * delta);
    this.x += (dx / length) * step;
    this.y += (dy / length) * step;
    const turn = Math.atan2(dx, dy) - this.turn;
    this.turn += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-6 * delta));
    return far < 0.42 && this.state !== 'flee' && player.safe <= 0;
  }

  change(state) {
    this.state = state;
    this.target = null;
    this.next = null;
  }

  // One step to where the number of steps gets smaller (or larger, if it flees)
  chooseTile(player, closed) {
    const { maze } = this;
    const [x, y] = [Math.floor(this.x), Math.floor(this.y)];
    if (this.state === 'wander') {
      if (!this.target || (this.target[0] === x && this.target[1] === y)) {
        do {
          this.target = [0, 0].map(() => Math.floor(this.random() * maze.size));
        } while (!maze.isOpen(...this.target) || maze.nearExit(...this.target));
      }
    } else this.target = player.tile;
    const steps = maze.distances(this.target, closed);
    const sign = this.state === 'flee' ? -1 : 1;
    let best = [x, y];
    let value = this.state === 'flee' ? -steps[y * maze.size + x] : Infinity;
    for (const [dx, dy] of maze.neighbors(x, y)) {
      const count = steps[(y + dy) * maze.size + x + dx];
      if (count >= 0 && count * sign < value) {
        value = count * sign;
        best = [x + dx, y + dy];
      }
    }
    return [best[0] + 0.5, best[1] + 0.5];
  }

  scare() {
    this.change('flee');
    this.memory = 6;
  }
}
