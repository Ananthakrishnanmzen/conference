class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.activeNodes = [];
  }

  initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val) {
    this.enabled = val;
    if (val) {
      this.initContext();
    } else {
      this.stopAll();
    }
  }

  stopAll() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop?.();
        node.disconnect?.();
      } catch {
        // ignore already stopped
      }
    });
    this.activeNodes = [];
  }

  /**
   * Plays the cinematic synth sequence synchronized from `startAtSeconds`
   * (e.g. if the user touches the screen at 2.3s into the animation).
   */
  playIntroSequence(startAtSeconds = 0) {
    if (!this.enabled) return;
    this.initContext();
    if (!this.ctx) return;

    this.stopAll();
    const t = Math.max(0, startAtSeconds);
    const now = this.ctx.currentTime;

    // 1. Low cinematic sub-bass swell (0.0s -> 5.2s)
    if (t < 5.0) {
      const delay = 0;
      const remaining = 5.2 - t;
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      const startFreq = t < 4.5 ? 55 - (t / 4.5) * 13 : 42;
      subOsc.frequency.setValueAtTime(Math.max(40, startFreq), now + delay);
      subOsc.frequency.exponentialRampToValueAtTime(42, now + delay + remaining);
      subGain.gain.setValueAtTime(0.001, now + delay);
      subGain.gain.linearRampToValueAtTime(0.16, now + delay + Math.min(0.6, remaining * 0.3));
      subGain.gain.exponentialRampToValueAtTime(0.001, now + delay + remaining);
      subOsc.connect(subGain).connect(this.ctx.destination);
      subOsc.start(now + delay);
      subOsc.stop(now + delay + remaining + 0.05);
      this.activeNodes.push(subOsc);
    }

    // 2. Rising shimmer pad (0.8s -> 5.5s)
    if (t < 5.3) {
      const padStartOffset = Math.max(0, 0.8 - t);
      const padDuration = 5.5 - Math.max(0.8, t);
      [220, 277.18, 329.63].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 0.985, now + padStartOffset);
        osc.frequency.linearRampToValueAtTime(freq, now + padStartOffset + Math.min(2.2, padDuration));
        gain.gain.setValueAtTime(0.0001, now + padStartOffset);
        gain.gain.linearRampToValueAtTime(0.032, now + padStartOffset + Math.min(0.8, padDuration * 0.4));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + padStartOffset + padDuration);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + padStartOffset);
        osc.stop(now + padStartOffset + padDuration + 0.05);
        this.activeNodes.push(osc);
      });
    }

    // 3. Whoosh pass-by during 3D letter swoop (2.1s -> 4.1s)
    if (t < 4.0) {
      const whooshOffset = Math.max(0, 2.1 - t);
      const whooshDur = Math.max(0.25, 4.1 - Math.max(2.1, t));
      const bufferSize = Math.ceil(this.ctx.sampleRate * whooshDur);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(240, now + whooshOffset);
      filter.frequency.exponentialRampToValueAtTime(1400, now + whooshOffset + whooshDur * 0.55);
      filter.frequency.exponentialRampToValueAtTime(300, now + whooshOffset + whooshDur);
      filter.Q.value = 1.8;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now + whooshOffset);
      noiseGain.gain.linearRampToValueAtTime(0.085, now + whooshOffset + whooshDur * 0.5);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + whooshOffset + whooshDur);
      noise.connect(filter).connect(noiseGain).connect(this.ctx.destination);
      noise.start(now + whooshOffset);
      noise.stop(now + whooshOffset + whooshDur + 0.05);
      this.activeNodes.push(noise);
    }

    // 4. Crisp metallic lock-in chimes at 4.4s & 7.2s
    [
      { at: 4.4, freq: 880 },
      { at: 7.2, freq: 1174.66 },
    ].forEach(({ at, freq }) => {
      if (t <= at + 0.15) {
        const offset = Math.max(0, at - t);
        const chime = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq, now + offset);
        cGain.gain.setValueAtTime(0.001, now + offset);
        cGain.gain.linearRampToValueAtTime(0.085, now + offset + 0.03);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 1.1);
        chime.connect(cGain).connect(this.ctx.destination);
        chime.start(now + offset);
        chime.stop(now + offset + 1.15);
        this.activeNodes.push(chime);
      }
    });
  }
}

export const soundEngine = new SoundEngine();
