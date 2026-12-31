// The noises of an old PC, made on the fly with Web Audio (no files): the power switch, the fan, the disk, the BIOS beep, the
// monitor's thunk, the startup and shutdown tunes (made up for this) and the mouse. Used by crt.ts. All of it is quiet.
export class Noises {
  on = true;
  #ctx: AudioContext | null = null;
  #out!: GainNode;
  #hiss!: AudioBuffer;
  #fan: { gain: GainNode; stop(): void } | null = null;

  /** Browsers only allow sound after a press, so the first call comes from one. */
  #ready() {
    if (!this.#ctx) {
      try {
        this.#ctx = new AudioContext();
      } catch {
        return null; // no sound on this device
      }
      this.#out = this.#ctx.createGain();
      this.#out.gain.value = this.on ? 0.5 : 0;
      this.#out.connect(this.#ctx.destination);
      this.#hiss = this.#ctx.createBuffer(1, this.#ctx.sampleRate * 2, this.#ctx.sampleRate);
      const data = this.#hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.#ctx;
  }
  /** Sound on or off; the fan comes back where it was. */
  mute(on: boolean) {
    this.on = on;
    if (this.#ctx) this.#out.gain.setTargetAtTime(on ? 0.5 : 0, this.#ctx.currentTime, 0.03);
  }
  /** Off screen: nothing plays and nothing costs battery. */
  rest(away: boolean) {
    if (away) void this.#ctx?.suspend();
    else void this.#ctx?.resume();
  }

  #tone(at: number, hz: number, seconds: number, volume: number, type: OscillatorType = 'sine', to = hz) {
    const ctx = this.#ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + at;
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(this.#out);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }
  #noise(at: number, seconds: number, volume: number, hz: number, type: BiquadFilterType = 'bandpass', q = 1) {
    const ctx = this.#ctx!;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const t = ctx.currentTime + at;
    src.buffer = this.#hiss;
    filter.type = type;
    filter.frequency.value = hz;
    filter.Q.value = q;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    src.connect(filter).connect(gain).connect(this.#out);
    src.start(t, Math.random());
    src.stop(t + seconds + 0.02);
  }

  /** The power switch, then the fan and the disk spinning up. */
  power() {
    const ctx = this.#ready();
    if (!ctx) return;
    this.#noise(0, 0.05, 0.9, 1400);
    this.#tone(0, 130, 0.09, 0.5, 'square', 60);
    this.#fan?.stop();
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    src.buffer = this.#hiss;
    src.loop = true;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(90, t);
    filter.frequency.exponentialRampToValueAtTime(620, t + 2.5);
    hum.frequency.setValueAtTime(35, t);
    hum.frequency.exponentialRampToValueAtTime(118, t + 2.5);
    humGain.gain.value = 0.16;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 2);
    gain.gain.setTargetAtTime(0.035, t + 7, 4); // it settles once Miku OS is up
    src.connect(filter).connect(gain);
    hum.connect(humGain).connect(gain);
    gain.connect(this.#out);
    src.start();
    hum.start();
    this.#fan = {
      gain,
      stop: () => {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.3);
        filter.frequency.cancelScheduledValues(now);
        filter.frequency.setTargetAtTime(80, now, 0.4);
        src.stop(now + 2);
        hum.stop(now + 2);
        this.#fan = null;
      },
    };
  }
  /** Pulled the plug, or shut down. */
  off() {
    if (!this.#ctx) return;
    this.#noise(0, 0.05, 0.8, 1100);
    this.#fan?.stop();
  }
  /** The monitor waking up. */
  thunk() {
    if (!this.#ready()) return;
    this.#tone(0, 75, 0.4, 0.8, 'sine', 42);
    this.#noise(0, 0.25, 0.12, 5200, 'highpass');
  }
  beep() {
    if (this.#ready()) this.#tone(0, 990, 0.17, 0.12, 'square');
  }
  /** One move of the disk's arm. */
  tick() {
    if (!this.#ctx) return;
    this.#noise(0, 0.018 + Math.random() * 0.02, 0.25 + Math.random() * 0.3, 700 + Math.random() * 1100, 'bandpass', 3);
  }
  click() {
    if (!this.#ready()) return;
    this.#noise(0, 0.014, 0.6, 3200, 'bandpass', 2);
    this.#noise(0.07, 0.012, 0.35, 4200, 'bandpass', 2);
  }
  hello() {
    if (this.#ready())
      [523, 784, 988, 1175, 1568].forEach(
        (hz, i) => (this.#tone(i * 0.17, hz, 1.5, 0.13, 'triangle'), this.#tone(i * 0.17, hz / 2, 1.3, 0.08)),
      );
  }
  bye() {
    if (this.#ready()) [1175, 988, 784, 523].forEach((hz, i) => this.#tone(i * 0.2, hz, 1.1, 0.12, 'triangle'));
  }
}
