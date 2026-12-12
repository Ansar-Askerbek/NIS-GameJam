window.AudioFX = {
  ctx: null,
  muted: false,
  humBuffer: null,
  humSource: null,
  humGain: null,
  loadingHum: false,
  humActive: false,

  getCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },

  async loadHum(url = "SaberDuel.wav") {
    if (this.humBuffer || this.loadingHum) return;
    this.loadingHum = true;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      this.humBuffer = await this.getCtx().decodeAudioData(arr);
      if (this.humActive && !this.muted) {
        this.startHum();
      }
    } catch (e) {} finally {
      this.loadingHum = false;
    }
  },

  startHum() {
    this.humActive = true;
    if (this.muted || !this.humBuffer || this.humSource) return;
    try {
      const ctx = this.getCtx();
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = this.humBuffer;
      src.loop = true;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.15);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.humSource = src;
      this.humGain = gain;
    } catch (e) {}
  },

  updateHum(speed) {
    if (!this.humSource || !this.humGain) return;
    const ctx = this.getCtx();
    const rate = Math.min(2.0, Math.max(0.65, 0.75 + speed / 360));
    this.humSource.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.05);
  },

  stopHum() {
    this.humActive = false;
    if (!this.humSource) return;
    try { this.humSource.stop(); } catch (e) {}
    this.humSource = null;
    this.humGain = null;
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopHum();
    return this.muted;
  },

  play(freqStart, freqEnd, type = "sine", duration = 0.1, volume = 0.07) {
    if (this.muted) return;
    try {
      const ctx = this.getCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  },

  placePlus()  { this.play(580, 740, "sine", 0.08); },
  placeMinus() { this.play(460, 340, "sine", 0.08); },
  placeOther() { this.play(280, 360, "triangle", 0.1); },
  erase()      { this.play(260, 120, "sawtooth", 0.09, 0.05); },
  launch() {
    this.stopHum();
    this.loadHum();
    this.play(320, 680, "sine", 0.16);
    this.startHum();
  },
  fail() {
    this.stopHum();
    this.play(220, 75, "sawtooth", 0.3, 0.08);
  },
  win() {
    this.stopHum();
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.play(f, f, "sine", 0.18, 0.08), i * 65);
    });
  }
};
