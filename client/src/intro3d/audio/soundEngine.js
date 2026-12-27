class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.activeNodes = [];
    this.masterGain = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.75;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  async unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    // iOS Safari silent buffer unlock
    try {
      const silentBuf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silentBuf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  setEnabled(val) {
    this.enabled = val;
    if (val) {
      this.unlock();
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
   * Unlocks AudioContext (for mobile iOS/Android & desktop) and plays
   * the cinematic sequence synchronized from `getCurrentSec()`.
   */
  async unlockAndPlayFrom(getCurrentSec) {
    this.enabled = true;
    const ready = await this.unlock();
    if (!ready || !this.enabled) return false;
    const sec = typeof getCurrentSec === 'function' ? getCurrentSec() : 0;
    this.playIntroSequence(sec);
    return true;
  }

  playIntroSequence(startAtSeconds = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopAll();
    const t = Math.max(0, startAtSeconds);
    const now = ctx.currentTime;
    const out = this.masterGain;

    // 1. Warm Cinematic Bass + Mid-Bass Swell (audible on mobile & laptop speakers)
    if (t < 5.2) {
      const remaining = Math.max(0.3, 5.4 - t);
      [55, 110, 165].forEach((baseFreq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'sawtooth';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, now + remaining);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);

        const peak = idx === 0 ? 0.35 : idx === 1 ? 0.18 : 0.1;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.45, remaining * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.001, now + remaining);

        osc.connect(filter).connect(gain).connect(out);
        osc.start(now);
        osc.stop(now + remaining + 0.05);
        this.activeNodes.push(osc);
      });
    }

    // 2. Rising Shimmer Pad (0.6s -> 6.0s)
    if (t < 5.8) {
      const padOffset = Math.max(0, 0.6 - t);
      const padDur = Math.max(0.4, 6.0 - Math.max(0.6, t));
      [220, 277.18, 329.63, 440].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 0.985, now + padOffset);
        osc.frequency.linearRampToValueAtTime(freq, now + padOffset + Math.min(2.0, padDur));
        gain.gain.setValueAtTime(0.001, now + padOffset);
        gain.gain.linearRampToValueAtTime(0.11, now + padOffset + Math.min(0.5, padDur * 0.3));
        gain.gain.exponentialRampToValueAtTime(0.001, now + padOffset + padDur);
        osc.connect(gain).connect(out);
        osc.start(now + padOffset);
        osc.stop(now + padOffset + padDur + 0.05);
        this.activeNodes.push(osc);
      });
    }

    // 3. Whoosh pass-by during 3D letter swoop (2.0s -> 4.2s)
    if (t < 4.1) {
      const whooshOffset = Math.max(0, 2.0 - t);
      const whooshDur = Math.max(0.3, 4.2 - Math.max(2.0, t));
      const bufferSize = Math.ceil(ctx.sampleRate * whooshDur);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, now + whooshOffset);
      filter.frequency.exponentialRampToValueAtTime(1600, now + whooshOffset + whooshDur * 0.55);
      filter.frequency.exponentialRampToValueAtTime(350, now + whooshOffset + whooshDur);
      filter.Q.value = 1.6;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now + whooshOffset);
      noiseGain.gain.linearRampToValueAtTime(0.24, now + whooshOffset + whooshDur * 0.5);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + whooshOffset + whooshDur);
      noise.connect(filter).connect(noiseGain).connect(out);
      noise.start(now + whooshOffset);
      noise.stop(now + whooshOffset + whooshDur + 0.05);
      this.activeNodes.push(noise);
    }

    // 4. Crisp metallic lock-in chimes at 4.4s & 7.2s
    [
      { at: 4.4, freqs: [880, 1318.51] },
      { at: 7.2, freqs: [1174.66, 1760] },
    ].forEach(({ at, freqs }) => {
      if (t <= at + 0.25) {
        const offset = Math.max(0, at - t);
        freqs.forEach((freq, i) => {
          const chime = ctx.createOscillator();
          const cGain = ctx.createGain();
          chime.type = 'sine';
          chime.frequency.setValueAtTime(freq, now + offset);
          cGain.gain.setValueAtTime(0.001, now + offset);
          cGain.gain.linearRampToValueAtTime(i === 0 ? 0.24 : 0.14, now + offset + 0.025);
          cGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 1.25);
          chime.connect(cGain).connect(out);
          chime.start(now + offset);
          chime.stop(now + offset + 1.3);
          this.activeNodes.push(chime);
        });
      }
    });
  }
}

export const soundEngine = new SoundEngine();
