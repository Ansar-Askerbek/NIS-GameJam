window.AudioFX = {
  ctx: new (window.AudioContext || window.webkitAudioContext)(),

  play(freq, type = "sine", duration = 0.1) {
    try {
      if (this.ctx.state === "suspended") this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.07, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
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