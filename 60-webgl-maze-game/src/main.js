import './style.css';
import { Game } from './Game.js';
import { Controls } from './Player.js';
import { Renderer } from './Renderer.js';
import { Sound } from './Sound.js';
import { UI } from './ui.js';

const canvas = document.querySelector('#maze');
const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });

function start() {
  const controls = new Controls(canvas);
  const sound = new Sound();
  const ui = new UI();
  const renderer = new Renderer(gl);
  const game = new Game(gl, controls, sound, ui);
  const touch = matchMedia('(pointer: coarse)').matches;
  document.body.classList.toggle('touch', touch);

  // The browser gives us the mouse only after a click, and it may say no
  const takeMouse = async () => {
    if (touch) return;
    try {
      await canvas.requestPointerLock();
    } catch { /* then you look around by dragging */ }
  };
  const pause = () => {
    if (game.state !== 'play') return;
    game.state = 'pause';
    sound.quiet();
    ui.show('pause');
  };
  ui.connect({
    onPlay(number) {
      sound.start();
      ui.show(null);
      takeMouse();
      game.start(number);
    },
    onResume() {
      ui.show(null);
      takeMouse();
      game.state = 'play';
    },
    onMute: () => sound.toggle()
  });
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement) pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('keydown', (event) => {
    if (event.code === 'KeyP' || event.code === 'Escape') pause();
  });
  document.querySelector('#flare').addEventListener('pointerdown', () => { controls.flare = true; });
  document.querySelector('#stop').addEventListener('click', pause);

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min(0.05, now / 1000 - last);
    last = now / 1000;
    const ratio = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    renderer.resize(width, height);
    game.update(delta);
    renderer.draw(game, last);
  }
  requestAnimationFrame(frame);
  return { controls, game, renderer, sound, ui };
}

if (gl) {
  window.app = start();
  canvas.addEventListener('webglcontextlost', () => location.reload());
} else document.body.classList.add('fallback');
