// All sounds are made of waves and noise. There isn't a single file
export class Sound {
  start() {
    if (this.context) {
      this.context.resume();
      return;
    }
    const context = new AudioContext();
    this.context = context;
    this.out = context.createGain();
    this.out.gain.value = this.muted ? 0 : 0.7;
    this.out.connect(context.destination);
    this.hiss = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = this.hiss.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

    // The wind never stops. A slow wave opens and closes the filter
    const wind = this.noise(240, 0.05, true);
    const slow = context.createOscillator();
    const depth = context.createGain();
    slow.frequency.value = 0.07;
    depth.gain.value = 130;
    slow.connect(depth).connect(wind.filter.frequency);
    slow.start();

    this.ghost = this.hum([58, 61.5, 116.7], 'sawtooth', 320);
    this.key = this.hum([660, 662.5, 990], 'sine', 2000);
  }

  noise(frequency, volume, loop = false, type = 'lowpass') {
    const source = this.context.createBufferSource();
    source.buffer = this.hiss;
    source.loop = loop;
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(this.out);
    source.start(0, Math.random());
    return { source, filter, gain };
  }

  // A tone that's always there. Its volume and its side come from the game
  hum(tones, type, limit) {
    const { context } = this;
    const gain = context.createGain();
    const side = context.createStereoPanner();
    const filter = context.createBiquadFilter();
    gain.gain.value = 0;
    filter.frequency.value = limit;
    for (const frequency of tones) {
      const wave = context.createOscillator();
      Object.assign(wave, { type });
      wave.frequency.value = frequency;
      wave.connect(filter);
      wave.start();
    }
    filter.connect(gain).connect(side).connect(this.out);
    return { gain, side };
  }

  // Where is it? Left or right, and near or far
  place(name, player, thing, reach, loud) {
    const hum = this[name];
    if (!hum) return;
    const now = this.context.currentTime;
    let [volume, side] = [0, 0];
    if (thing) {
      const [dx, dy] = [thing.x - player.x, thing.y - player.y];
      const far = Math.hypot(dx, dy);
      volume = Math.max(0, 1 - far / reach) ** 2 * loud;
      side = (dx * Math.cos(player.yaw) - dy * Math.sin(player.yaw)) / Math.max(far, 0.5);
    }
    hum.gain.gain.setTargetAtTime(volume, now, 0.15);
    hum.side.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, side)), now, 0.1);
  }

  tone(frequency, after, long, volume, type = 'sine', end = frequency) {
    if (!this.context) return;
    const start = this.context.currentTime + after;
    const wave = this.context.createOscillator();
    const gain = this.context.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(frequency, start);
    wave.frequency.exponentialRampToValueAtTime(end, start + long);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    wave.connect(gain).connect(this.out);
    wave.start(start);
    wave.stop(start + long + 0.05);
  }

  burst(frequency, long, volume, type) {
    if (!this.context) return;
    const { source, gain } = this.noise(frequency, volume, false, type);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + long);
    source.stop(this.context.currentTime + long);
  }

  step(pace) {
    this.burst(380 + Math.random() * 250, 0.11, 0.1 + pace * 0.09);
  }

  play(name) {
    const sounds = {
      key: () => [660, 880, 1320, 1760].forEach((f, i) => this.tone(f, i * 0.09, 0.5, 0.13)),
      oil: () => [220, 330, 440].forEach((f, i) => this.tone(f, i * 0.07, 0.25, 0.14, 'triangle')),
      flare: () => {
        this.burst(1800, 0.7, 0.4, 'bandpass');
        this.tone(180, 0, 0.6, 0.2, 'triangle', 900);
      },
      gate: () => {
        this.burst(160, 1.6, 0.9);
        for (let i = 0; i < 7; i += 1) this.tone(95 - i * 4, i * 0.2, 0.18, 0.2, 'square', 55);
      },
      hunt: () => [233, 247, 311].forEach((f) => this.tone(f, 0, 1.1, 0.06, 'sawtooth', f * 0.7)),
      hit: () => {
        this.burst(900, 0.5, 0.6);
        this.tone(140, 0, 0.7, 0.4, 'sawtooth', 38);
      },
      heart: () => [0, 0.16].forEach((after) => this.tone(62, after, 0.14, 0.45, 'sine', 40)),
      won: () => [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, i * 0.13, 0.9, 0.12, 'triangle')),
      lost: () => [330, 311, 262, 196].forEach((f, i) => this.tone(f, i * 0.28, 0.8, 0.12, 'triangle'))
    };
    sounds[name]();
  }

  quiet() {
    if (!this.context) return;
    [this.ghost, this.key].forEach((hum) => {
      hum.gain.gain.setTargetAtTime(0, this.context.currentTime, 0.2);
    });
  }

  toggle() {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 0.7;
    return this.muted;
  }
}
