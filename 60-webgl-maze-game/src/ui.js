import { LEVELS } from './levels.js';

const $ = (selector) => document.querySelector(selector);
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function readTimes() {
  try {
    return JSON.parse(localStorage.getItem('duskmaze')) ?? [];
  } catch { return []; }
}

export class UI {
  constructor() {
    this.times = readTimes();                              // the best time of each level
  }

  connect({ onPlay, onResume, onMute }) {
    this.onPlay = onPlay;
    $('#resume').addEventListener('click', onResume);
    $('#again').addEventListener('click', () => onPlay(this.number));
    $('#next').addEventListener('click', () => onPlay(this.number + 1));
    for (const button of document.querySelectorAll('.menu')) {
      button.addEventListener('click', () => this.show('menu'));
    }
    $('#sound').addEventListener('click', () => {
      $('#sound').textContent = onMute() ? 'Sound is off' : 'Sound is on';
    });
    this.show('menu');
  }

  // Only one of the screens is visible, or none of them
  show(name) {
    for (const screen of document.querySelectorAll('.screen')) screen.hidden = screen.id !== name;
    $('#hud').hidden = Boolean(name) && name !== 'pause';
    if (name !== 'menu') return;
    $('#levels').replaceChildren(...LEVELS.map((level, i) => {
      const button = document.createElement('button');
      button.disabled = i > 0 && !this.times[i - 1];
      button.innerHTML = `<b>${i + 1}</b><span>${level.name}</span>`
        + `<small>${this.times[i] ? clock(this.times[i]) : ''}</small>`;
      button.addEventListener('click', () => this.onPlay(i));
      return button;
    }));
  }

  update({ player, keys, level, time }) {
    const count = level.maze.keys.length;
    $('#hearts').textContent = '♥'.repeat(player.hearts) + '♡'.repeat(3 - player.hearts);
    $('#keys').textContent = `${count - keys.length} of ${count} keys`;
    $('#oil i').style.width = `${player.oil * 100}%`;
    $('#oil').classList.toggle('low', player.oil < 0.25);
    $('#time').textContent = clock(time);
  }

  say(text) {
    $('#message').textContent = text;
    $('#message').classList.add('on');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => $('#message').classList.remove('on'), 4000);
  }

  showEnd(game, result) {
    const { number, time } = game;
    this.number = number;
    const won = result === 'won';
    const best = this.times[number];
    if (won && (!best || time < best)) {
      this.times[number] = time;
      try {
        localStorage.setItem('duskmaze', JSON.stringify(this.times));
      } catch { /* private window: the times are gone after closing it */ }
    }
    $('#title').textContent = won ? 'You found the way out' : 'The maze keeps you';
    $('#result').textContent = won
      ? `${clock(time)}${best ? `, your best was ${clock(best)}` : ''}`
      : 'Try again. The maze is still the same.';
    $('#next').hidden = !won || number === LEVELS.length - 1;
    this.drawMap(game);
    document.exitPointerLock?.();
    setTimeout(() => this.show('end'), 700);
  }

  // Now you may see it: the maze from above, and the way you walked
  drawMap({ level, trail, ghosts, keys }) {
    const { maze } = level;
    const canvas = $('#map');
    const context = canvas.getContext('2d');
    const size = canvas.width / maze.size;
    context.fillStyle = '#141a2b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < maze.size; y += 1) {
      for (let x = 0; x < maze.size; x += 1) {
        context.fillStyle = maze.isOpen(x, y) ? '#39435f' : '#141a2b';
        context.fillRect(x * size, y * size, size + 0.5, size + 0.5);
      }
    }
    const dot = ({ x, y }, color, part) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x * size, y * size, size * part, 0, Math.PI * 2);
      context.fill();
    };
    context.strokeStyle = '#ffb648';
    context.lineWidth = Math.max(2, size * 0.16);
    context.lineJoin = 'round';
    context.beginPath();
    trail.forEach(({ x, y }) => context.lineTo(x * size, y * size));
    context.stroke();
    const middle = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });
    maze.keys.forEach((key) => dot(middle(key), '#ffd98a', 0.24));
    keys.forEach((key) => dot(key, '#8a7a55', 0.24));
    ghosts.forEach((ghost) => dot(ghost, '#7fd0ff', 0.3));
    dot(middle(maze.start), '#fff', 0.3);
    dot(middle(maze.exit), '#8be0ff', 0.4);
  }
}
