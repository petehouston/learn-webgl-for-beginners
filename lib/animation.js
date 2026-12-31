import { multiply } from './mat4.js';
import { slerp } from './quat.js';

const NAMES = { translation: 'position', rotation: 'rotation', scale: 'scale' };

function blend(name, a, b, t) {
  if (name === 'rotation') return slerp(a, b, t);
  return a.map((value, i) => value + (b[i] - value) * t);
}

// Where is this track at the given time?
function sample({ name, times, values, size, step }, time) {
  const at = (i) => Array.from(values.subarray(i * size, i * size + size));
  if (time <= times[0]) return at(0);
  if (time >= times[times.length - 1]) return at(times.length - 1);
  let i = 1;
  while (times[i] < time) i += 1;
  if (step) return at(i - 1);
  return blend(name, at(i - 1), at(i), (time - times[i - 1]) / (times[i] - times[i - 1]));
}

export function createPlayer({ json, nodes, read }) {
  const clips = {};
  for (const { name, channels, samplers } of json.animations ?? []) {
    const tracks = channels.filter(({ target }) => NAMES[target.path]).map((channel) => {
      const { input, output, interpolation } = samplers[channel.sampler];
      return {
        node: nodes[channel.target.node],
        name: NAMES[channel.target.path],
        size: channel.target.path === 'rotation' ? 4 : 3,
        times: read(input),
        values: read(output),
        step: interpolation === 'STEP'
      };
    });
    const duration = Math.max(...tracks.map(({ times }) => times[times.length - 1]));
    clips[name] = { name, tracks, duration };
  }

  // The pose without any animation
  const rest = nodes.map(({ position, rotation, scale }) => ({ position, rotation, scale }));
  const order = new Map(nodes.map((node, i) => [node, i]));

  function getPose({ clip, time }) {
    const pose = rest.map((values) => ({ ...values }));
    for (const track of clip.tracks) {
      pose[order.get(track.node)][track.name] = sample(track, time);
    }
    return pose;
  }

  let now = null;
  let last = null;
  let fade = 1;
  let fadeTime = 0.3;

  return {
    clips,
    get current() { return now?.clip.name; },

    play(name, { fade: seconds = 0.3, once = false, speed = 1 } = {}) {
      if (now?.clip === clips[name] && !once) return;
      last = now;
      now = { clip: clips[name], time: 0, once, speed };
      fade = last ? 0 : 1;
      fadeTime = seconds;
    },

    update(delta) {
      for (const state of [now, last]) {
        if (!state) continue;
        const { duration } = state.clip;
        state.time += delta * state.speed;
        state.time = state.once ? Math.min(state.time, duration) : state.time % duration;
      }
      fade = Math.min(1, fade + delta / fadeTime);
      const pose = getPose(now);
      const old = fade < 1 ? getPose(last) : null;
      nodes.forEach((node, i) => {
        for (const name of ['position', 'rotation', 'scale']) {
          node[name] = old ? blend(name, old[i][name], pose[i][name], fade) : pose[i][name];
        }
      });
      return now.once && now.time >= now.clip.duration;             // finished?
    }
  };
}

// The matrices of all bones of a skin, one after the other
export function getBones({ json, nodes, read }, index) {
  const { joints, inverseBindMatrices } = json.skins[index];
  const inverseBind = read(inverseBindMatrices);
  const bones = new Float32Array(joints.length * 16);
  return function update() {
    joints.forEach((joint, i) => {
      const bind = inverseBind.subarray(i * 16, i * 16 + 16);
      bones.set(multiply(nodes[joint].world, bind), i * 16);
    });
    return bones;
  };
}
