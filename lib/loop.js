// Calls update(time, delta) for every frame, both in seconds
export function startLoop(update) {
  let id = 0;
  let last = null;
  let time = 0;

  function frame(now) {
    id = requestAnimationFrame(frame);
    const delta = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
    last = now;
    time += delta;
    update(time, delta);
  }

  const loop = {
    get running() {
      return id !== 0;
    },
    start() {
      if (id) return;
      last = null;
      id = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    }
  };
  loop.start();
  return loop;
}
