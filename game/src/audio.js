// Rooftop Rumble — synthesized sound effects via WebAudio.
// One clear job: every sound the game makes, built from oscillators and
// filtered noise at run time. No audio files, no network, no assets.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  /** Browsers only allow audio after a user gesture: call on first input. */
  unlock() {
    try {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.32;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  _tone(freq, duration, type, volume, slideTo) {
    if (!this.ctx || !this.enabled) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Headless or locked audio: the game plays on silently.
    }
  }

  _noise(duration, volume, lowpass) {
    if (!this.ctx || !this.enabled) return;
    try {
      const now = this.ctx.currentTime;
      const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start(now);
    } catch {
      // Silent fallback.
    }
  }

  /** A landed hit: low thump plus a short noise crack, heavier for big hits. */
  hit(damage) {
    const heavy = damage >= 14;
    this._tone(heavy ? 90 : 130, heavy ? 0.22 : 0.14, 'sine', 0.9, 45);
    this._noise(heavy ? 0.16 : 0.09, heavy ? 0.7 : 0.45, heavy ? 2400 : 3600);
  }

  /** A blocked hit: a short metallic clink. */
  block() {
    this._tone(620, 0.08, 'square', 0.25, 420);
    this._tone(930, 0.06, 'square', 0.15, 700);
  }

  jump() {
    this._tone(240, 0.12, 'sine', 0.18, 480);
  }

  round() {
    this._tone(392, 0.16, 'triangle', 0.4);
    setTimeout(() => this._tone(523, 0.22, 'triangle', 0.4), 150);
  }

  ko() {
    this._tone(70, 0.6, 'sine', 1.0, 30);
    this._noise(0.5, 0.8, 1200);
    this._tone(1046, 0.1, 'square', 0.12, 1046);
  }

  ui() {
    this._tone(660, 0.07, 'triangle', 0.3, 880);
  }
}
