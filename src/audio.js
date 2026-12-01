/**
 * Procedural Web Audio API synthesizer for Arctic wind ambience, surface-aware
 * footsteps, thermal heating/cooling cues, electrical latches, and cornice impacts.
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;

    this.volumes = {
      master: 0.8,
      music: 0.7,
      sfx: 0.85,
    };

    this.windStarted = false;
    this.windFilter = null;
    this.windSubGain = null;
    this.noiseBuffer = null;

    this._lastHeatTick = 0;
    this._lastCoolTick = 0;
    this._lastShadowPing = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.ambienceGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this._buildNoiseBuffer();
      this._applyVolumes();
      this._startArcticWind();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _buildNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }
    this.noiseBuffer = buffer;
  }

  _startArcticWind() {
    if (!this.ctx || !this.noiseBuffer || this.windStarted) return;
    this.windStarted = true;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 1.6;

    // Slow wind gust LFO
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.22;

    // Deep glacier drone pad
    const drone = this.ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 55; // A1
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.045;
    drone.connect(droneGain);
    droneGain.connect(this.ambienceGain);

    src.connect(filter);
    filter.connect(subGain);
    subGain.connect(this.ambienceGain);

    src.start();
    lfo.start();
    drone.start();

    this.windFilter = filter;
    this.windSubGain = subGain;
  }

  setStormIntensity(intensity) {
    if (!this.ctx || !this.windSubGain || !this.windFilter) return;
    const now = this.ctx.currentTime;
    this.windSubGain.gain.setTargetAtTime(0.18 + intensity * 0.24, now, 0.4);
    this.windFilter.frequency.setTargetAtTime(280 + intensity * 240, now, 0.4);
  }

  setVolume(channel, value01) {
    this.volumes[channel] = Math.max(0, Math.min(1, value01));
    this._applyVolumes();
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volumes.master, now, 0.03);
    this.ambienceGain.gain.setTargetAtTime(this.volumes.music, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, now, 0.03);
  }

  _playNoiseBurst({ duration = 0.1, freq = 600, q = 1.0, type = 'bandpass', gain = 0.18, endFreq = null }) {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 0.85 + Math.random() * 0.3;

    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, now);
    if (endFreq) filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    filter.Q.value = q;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    src.start(now, Math.random() * 1.5, duration + 0.02);
  }

  _playTone({ freq = 220, endFreq = null, type = 'sine', duration = 0.2, gain = 0.14, delay = 0 }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFootstep(surface = 'snow') {
    if (surface === 'ice') {
      this._playNoiseBurst({ duration: 0.075, freq: 1850, q: 2.2, type: 'highpass', gain: 0.11 });
      this._playTone({ freq: 720 + Math.random() * 140, endFreq: 420, type: 'triangle', duration: 0.05, gain: 0.045 });
    } else if (surface === 'metal') {
      this._playNoiseBurst({ duration: 0.07, freq: 900, q: 1.8, gain: 0.12 });
      this._playTone({ freq: 190 + Math.random() * 35, endFreq: 95, type: 'triangle', duration: 0.08, gain: 0.08 });
    } else {
      // Snow crunch
      this._playNoiseBurst({ duration: 0.11, freq: 580 + Math.random() * 180, q: 0.9, gain: 0.15 });
    }
  }

  playJump() {
    this._playNoiseBurst({ duration: 0.14, freq: 420, endFreq: 980, q: 1.1, gain: 0.12 });
    this._playTone({ freq: 165, endFreq: 310, type: 'sine', duration: 0.13, gain: 0.09 });
  }

  playLand(surface = 'snow') {
    this._playTone({ freq: 110, endFreq: 48, type: 'sine', duration: 0.14, gain: 0.18 });
    this.playFootstep(surface);
  }

  playInteractOpen() {
    this._playTone({ freq: 320, endFreq: 480, type: 'triangle', duration: 0.09, gain: 0.11 });
    this._playTone({ freq: 640, type: 'sine', duration: 0.11, gain: 0.06, delay: 0.04 });
  }

  playInteractClose() {
    this._playTone({ freq: 440, endFreq: 260, type: 'triangle', duration: 0.09, gain: 0.09 });
  }

  playHeat(nowSec) {
    if (nowSec - this._lastHeatTick < 0.11) return;
    this._lastHeatTick = nowSec;
    this._playNoiseBurst({ duration: 0.12, freq: 680, endFreq: 1100, q: 1.5, gain: 0.07 });
    this._playTone({ freq: 240 + Math.random() * 30, endFreq: 290, type: 'sawtooth', duration: 0.09, gain: 0.025 });
  }

  playCool(nowSec) {
    if (nowSec - this._lastCoolTick < 0.11) return;
    this._lastCoolTick = nowSec;
    this._playNoiseBurst({ duration: 0.12, freq: 2400, endFreq: 1500, q: 2.0, type: 'bandpass', gain: 0.075 });
    this._playTone({ freq: 920 + Math.random() * 80, endFreq: 760, type: 'sine', duration: 0.08, gain: 0.03 });
  }

  playBridgeMove() {
    this._playTone({ freq: 115, endFreq: 130, type: 'sawtooth', duration: 0.09, gain: 0.022 });
  }

  playElectricalLatch() {
    this._playTone({ freq: 220, endFreq: 880, type: 'sawtooth', duration: 0.16, gain: 0.11 });
    this._playTone({ freq: 440, type: 'triangle', duration: 0.35, gain: 0.14, delay: 0.06 });
    this._playTone({ freq: 659.25, type: 'sine', duration: 0.42, gain: 0.12, delay: 0.12 });
    this._playTone({ freq: 880, type: 'sine', duration: 0.5, gain: 0.1, delay: 0.18 });
    this._playNoiseBurst({ duration: 0.18, freq: 1600, q: 2.5, gain: 0.12 });
  }

  playCorniceCrack() {
    this._playNoiseBurst({ duration: 0.16, freq: 1450, endFreq: 420, q: 2.4, gain: 0.22 });
    this._playTone({ freq: 520, endFreq: 140, type: 'square', duration: 0.12, gain: 0.08 });
  }

  playCorniceCollapse() {
    this._playTone({ freq: 95, endFreq: 32, type: 'sine', duration: 0.48, gain: 0.32 });
    this._playNoiseBurst({ duration: 0.55, freq: 340, endFreq: 95, q: 0.8, type: 'lowpass', gain: 0.3 });
    this._playNoiseBurst({ duration: 0.35, freq: 1200, q: 1.3, gain: 0.16 });
  }

  playShadowWarning(nowSec, proximity01) {
    const interval = Math.max(0.28, 0.95 - proximity01 * 0.65);
    if (nowSec - this._lastShadowPing < interval) return;
    this._lastShadowPing = nowSec;
    this._playTone({
      freq: 110 + proximity01 * 70,
      endFreq: 75,
      type: 'sine',
      duration: 0.22,
      gain: 0.04 + proximity01 * 0.08,
    });
  }

  playDefeat() {
    this._playTone({ freq: 196, endFreq: 68, type: 'sawtooth', duration: 0.65, gain: 0.16 });
    this._playTone({ freq: 146.8, endFreq: 55, type: 'sine', duration: 0.75, gain: 0.22, delay: 0.08 });
    this._playNoiseBurst({ duration: 0.45, freq: 260, q: 0.9, gain: 0.18 });
  }

  playVictory() {
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, type: 'triangle', duration: 0.55, gain: 0.12, delay: idx * 0.09 });
    });
  }
}
