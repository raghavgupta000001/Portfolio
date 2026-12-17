type ClickVariant = 'soft' | 'enter';

/**
 * Synthesizes subtle mechanical clicks and a low lo-fi room hum
 * purely via the browser's Web Audio API (no external audio assets).
 */
class DeskSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private humGain: GainNode | null = null;
  private humStarted = false;
  private muted = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private startHumNodes(ctx: AudioContext): void {
    if (this.humStarted || !this.masterGain) return;
    this.humStarted = true;

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    humGain.connect(this.masterGain);
    this.humGain = humGain;

    // Warm brown noise buffer for soft room air / distant fan texture
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.2;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(190, ctx.currentTime);
    noiseFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    const noiseLevel = ctx.createGain();
    noiseLevel.gain.setValueAtTime(0.28, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseLevel);
    noiseLevel.connect(humGain);
    noiseSource.start();

    // Subtle analog CRT low-frequency warm drone (55Hz + 110Hz)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55, ctx.currentTime);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.018, ctx.currentTime);

    const harmonicOsc = ctx.createOscillator();
    harmonicOsc.type = 'triangle';
    harmonicOsc.frequency.setValueAtTime(110, ctx.currentTime);

    const harmonicFilter = ctx.createBiquadFilter();
    harmonicFilter.type = 'lowpass';
    harmonicFilter.frequency.setValueAtTime(150, ctx.currentTime);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.008, ctx.currentTime);

    subOsc.connect(subGain);
    subGain.connect(humGain);
    harmonicOsc.connect(harmonicFilter);
    harmonicFilter.connect(harmonicGain);
    harmonicGain.connect(humGain);

    subOsc.start();
    harmonicOsc.start();
  }

  enable(): void {
    this.muted = false;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.startHumNodes(ctx);

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(1, now, 0.08);
    if (this.humGain) {
      this.humGain.gain.cancelScheduledValues(now);
      this.humGain.gain.setTargetAtTime(0.32, now, 0.35);
    }
  }

  mute(): void {
    this.muted = true;
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0, now, 0.05);
  }

  playClick(variant: ClickVariant = 'soft'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Short tactile switch transient (band-passed noise burst)
    const burstLen = Math.floor(ctx.sampleRate * 0.016);
    const burstBuffer = ctx.createBuffer(1, burstLen, ctx.sampleRate);
    const channel = burstBuffer.getChannelData(0);
    for (let i = 0; i < burstLen; i += 1) {
      const env = Math.pow(1 - i / burstLen, 2.2);
      channel[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = burstBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(variant === 'enter' ? 2800 : 2200, now);
    bandpass.Q.setValueAtTime(1.5, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(variant === 'enter' ? 0.14 : 0.09, now);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);

    // 2. Subtle damped mechanical body thock
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    const startFreq = variant === 'enter' ? 620 : 480;
    bodyOsc.frequency.setValueAtTime(startFreq, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(140, now + 0.025);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(variant === 'enter' ? 0.09 : 0.055, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.03);
  }
}

export const soundEngine = new DeskSoundEngine();

