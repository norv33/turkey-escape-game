// All sound is synthesised with the Web Audio API — no audio files, no network.
// The context is created lazily on the first user gesture, so the title screen
// stays silent until the player presses a key or clicks.

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.musicOn = false;
  }

  // Call from a user gesture (or a click/key handler) to unlock audio.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  tone(freq, duration, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      gain.gain.setValueAtTime(volume || 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Silence is better than a crash.
    }
  }

  noise(duration, volume, lowpass) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
      const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass || 1200;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(volume || 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start(now);
    } catch {
      // Silence is better than a crash.
    }
  }

  // The turkey's gobble: three quick descending blips.
  gobble() {
    this.tone(320, 0.09, 'square', 0.16, 180);
    setTimeout(() => this.tone(300, 0.09, 'square', 0.16, 170), 90);
    setTimeout(() => this.tone(280, 0.14, 'square', 0.16, 140), 180);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.18, 620);
  }

  dash() {
    this.noise(0.22, 0.22, 2600);
    this.tone(500, 0.18, 'sine', 0.1, 900);
  }

  pickup() {
    this.tone(880, 0.09, 'triangle', 0.2);
    setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.2), 80);
  }

  hurt() {
    this.tone(220, 0.25, 'sawtooth', 0.22, 90);
    this.noise(0.15, 0.18, 700);
  }

  spotted() {
    this.tone(660, 0.12, 'square', 0.2, 660);
    setTimeout(() => this.tone(880, 0.16, 'square', 0.2, 880), 120);
  }

  lost() {
    this.tone(520, 0.14, 'triangle', 0.16, 340);
  }

  knifeWhistle() {
    this.tone(1400, 0.3, 'sine', 0.08, 500);
  }

  ovenSizzle() {
    this.noise(0.4, 0.12, 3000);
  }

  click() {
    this.tone(700, 0.06, 'triangle', 0.18);
  }

  caughtSting() {
    const notes = [392, 370, 349, 311];
    notes.forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.5, 'sawtooth', 0.18), i * 170);
    });
  }

  escapeFanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.22), i * 130);
    });
  }

  // A light, cheerful music loop: a plucky bass line under a simple melody.
  // update() is called every frame; notes are scheduled a step at a time.
  startMusic() {
    this.musicOn = true;
  }

  stopMusic() {
    this.musicOn = false;
  }

  update(dt) {
    if (!this.musicOn || !this.context || this.muted) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.24;
    const melody = [523, 0, 659, 784, 0, 784, 659, 0, 587, 0, 659, 523, 0, 0, 587, 0];
    const bass = [131, 0, 0, 165, 0, 0, 196, 0, 131, 0, 0, 165, 0, 196, 0, 0];
    const note = melody[this.musicStep % melody.length];
    const low = bass[this.musicStep % bass.length];
    if (note) this.tone(note, 0.2, 'triangle', 0.07);
    if (low) this.tone(low, 0.22, 'sine', 0.12);
    this.musicStep++;
  }
}
