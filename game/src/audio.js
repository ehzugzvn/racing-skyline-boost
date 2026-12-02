// WebAudio: hover hum, boost whoosh, pad/gate chimes. Starts on first input.
const AudioSys = {
  ctx: null, osc: null, gain: null, noiseGain: null,
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.osc = this.ctx.createOscillator(); this.osc.type = 'sawtooth';
      const filt = this.ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 900;
      this.gain = this.ctx.createGain(); this.gain.gain.value = 0;
      this.osc.connect(filt).connect(this.gain).connect(this.ctx.destination);
      this.osc.start();
      const len = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const nf = this.ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1400;
      this.noiseGain = this.ctx.createGain(); this.noiseGain.gain.value = 0;
      src.connect(nf).connect(this.noiseGain).connect(this.ctx.destination);
      src.start();
    } catch (e) { /* audio optional */ }
  },
  update(speedPct, boosting) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.osc.frequency.setTargetAtTime(55 + speedPct * 190, t, 0.05);
    this.gain.gain.setTargetAtTime(0.015 + speedPct * 0.05, t, 0.08);
    this.noiseGain.gain.setTargetAtTime(boosting ? 0.09 : speedPct * 0.02, t, 0.08);
  },
  blip(freq, dur, vol) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  pad() { this.blip(880, 0.16); this.blip(1320, 0.2, 0.08); },
  chime() { this.blip(1046, 0.25); },
  thud() { this.blip(90, 0.18, 0.2); },
  count(final) { this.blip(final ? 1046 : 523, final ? 0.5 : 0.22, 0.16); },
};
