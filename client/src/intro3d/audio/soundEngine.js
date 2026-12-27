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

  playIntroSequence() {
    if (!this.enabled) return;
    this.initContext();
    if (!this.ctx) return;

    this.stopAll();
    const now = this.ctx.currentTime;

    // 1. Low cinematic sub-bass swell (0.0s -> 4.5s)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55, now);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + 4.5);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.18, now + 1.4);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 5.2);
    subOsc.connect(subGain).connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 5.3);
    this.activeNodes.push(subOsc);

    // 2. Rising shimmer pad (0.8s -> 5.0s)
    [220, 277.18, 329.63].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.98, now + 0.8);
      osc.frequency.linearRampToValueAtTime(freq, now + 3.2);
      gain.gain.setValueAtTime(0.0001, now + 0.8);
      gain.gain.linearRampToValueAtTime(0.035, now + 2.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now + 0.8);
      osc.stop(now + 5.6);
      this.activeNodes.push(osc);
    });

    // 3. Whoosh pass-by during 3D letter swoop (2.2s -> 4.1s)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now + 2.1);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 3.3);
    filter.frequency.exponentialRampToValueAtTime(300, now + 4.1);
    filter.Q.value = 1.8;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now + 2.1);
    noiseGain.gain.linearRampToValueAtTime(0.09, now + 3.2);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 4.1);
    noise.connect(filter).connect(noiseGain).connect(this.ctx.destination);
    noise.start(now + 2.1);
    noise.stop(now + 4.2);
    this.activeNodes.push(noise);

    // 4. Crisp metallic lock-in chime at 4.4s & 7.2s
    [4.4, 7.2].forEach((offset, idx) => {
      const chime = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(idx === 0 ? 880 : 1174.66, now + offset);
      cGain.gain.setValueAtTime(0.001, now + offset);
      cGain.gain.linearRampToValueAtTime(0.08, now + offset + 0.03);
      cGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 1.1);
      chime.connect(cGain).connect(this.ctx.destination);
      chime.start(now + offset);
      chime.stop(now + offset + 1.2);
      this.activeNodes.push(chime);
    });
  }
}

export const soundEngine = new SoundEngine();
