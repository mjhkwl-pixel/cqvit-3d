/** Subtle procedural Web Audio valley wind ambience (muted by default). */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private enabled = false;

  toggle(): boolean {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.025 * white) / 1.025;
        lastOut = data[i];
      }
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();

      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0;
      src.connect(filter).connect(this.gain).connect(this.ctx.destination);
      src.start();
    }

    this.enabled = !this.enabled;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.gain) {
      this.gain.gain.setTargetAtTime(this.enabled ? 0.14 : 0.0, this.ctx.currentTime, 0.35);
    }
    return this.enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}
