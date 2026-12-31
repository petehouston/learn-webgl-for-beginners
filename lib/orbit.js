import { add, scale } from './vec3.js';
import { lookAt } from './view.js';

export function createOrbit(canvas, options = {}) {
  const now = { yaw: 0.6, pitch: 0.4, distance: 5, target: [0, 0, 0], ...options };
  const goal = { ...now };
  const limits = { near: 1, far: 100, low: -1.5, high: 1.5, pan: true, ...options };
  const pointers = new Map();
  let gap = 0;

  function limit() {
    goal.pitch = Math.min(limits.high, Math.max(limits.low, goal.pitch));
    goal.distance = Math.min(limits.far, Math.max(limits.near, goal.distance));
  }

  // Move the target to the side and up, as seen from the camera
  function pan(dx, dy) {
    if (!limits.pan) return;
    const step = (goal.distance * 1.1) / canvas.clientHeight;
    const right = [Math.cos(now.yaw), 0, -Math.sin(now.yaw)];
    const up = [
      -Math.sin(now.pitch) * Math.sin(now.yaw),
      Math.cos(now.pitch),
      -Math.sin(now.pitch) * Math.cos(now.yaw)
    ];
    goal.target = add(goal.target, add(scale(right, -dx * step), scale(up, dy * step)));
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    gap = 0;
  });

  canvas.addEventListener('pointermove', (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last[0];
    const dy = event.clientY - last[1];
    pointers.set(event.pointerId, [event.clientX, event.clientY]);

    if (pointers.size === 2) {
      const [a, b] = pointers.values();
      const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) goal.distance *= gap / width;
      gap = width;
      pan(dx / 2, dy / 2);
    } else if (event.buttons === 2 || event.shiftKey) {
      pan(dx, dy);
    } else {
      goal.yaw -= (dx * Math.PI) / canvas.clientHeight;
      goal.pitch += (dy * Math.PI) / canvas.clientHeight;
    }
    limit();
  });

  function release(event) {
    pointers.delete(event.pointerId);
    gap = 0;
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const notch = Math.max(-100, Math.min(100, event.deltaY));
    goal.distance *= Math.exp(notch * 0.001);
    limit();
  }, { passive: false });

  return {
    now,
    goal,
    eye: [0, 0, 0],
    // Call it once in each frame, it returns the view matrix
    update(delta) {
      const part = 1 - Math.exp(-12 * delta);
      now.yaw += (goal.yaw - now.yaw) * part;
      now.pitch += (goal.pitch - now.pitch) * part;
      now.distance += (goal.distance - now.distance) * part;
      now.target = now.target.map((value, i) => value + (goal.target[i] - value) * part);
      const flat = now.distance * Math.cos(now.pitch);
      this.eye = add(now.target, [
        flat * Math.sin(now.yaw), now.distance * Math.sin(now.pitch), flat * Math.cos(now.yaw)
      ]);
      return lookAt(this.eye, now.target);
    }
  };
}
