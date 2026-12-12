window.AudioFX = {
  ctx: null,

  getCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },

  play(freq, type = "sine", duration = 0.1) {
    try {
      const ctx = this.getCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  },

  placePlus()  { this.play(640, "sine", 0.08); },
  placeMinus() { this.play(420, "sine", 0.08); },
  placeOther() { this.play(320, "triangle", 0.1); },
  erase()      { this.play(220, "sawtooth", 0.08); },
  launch()     { this.play(520, "sine", 0.14); },
  win()        { this.play(880, "sine", 0.3); },
  fail()       { this.play(150, "sawtooth", 0.25); }
};
