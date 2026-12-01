/**
 * Sheeja Fine Jewellery — Web Audio API Luxury Crystalline Chime
 * 100% Offline, synthesized harmonic sparkle and bells with zero external audio assets.
 */

class LuxuryAudioService {
  constructor() {
    this.audioCtx = null;
    this.isMuted = localStorage.getItem('sheeja_sound_muted') === 'true';
    this.hasInteracted = false;
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('sheeja_sound_muted', this.isMuted);
    if (!this.isMuted) {
      this.playTink();
    }
    return this.isMuted;
  }

  // Crystalline sparkle chime (gentle pentatonic bell cascade)
  playSparkle() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      // High delicate frequencies (C6, E6, G6, B6, C7, E7)
      const freqs = [1046.5, 1318.5, 1567.98, 1975.53, 2093.0, 2637.0];
      
      freqs.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const filter = this.audioCtx.createBiquadFilter();

        // Sine wave with soft bandpass for crystalline bell timbre
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, now + idx * 0.045);
        filter.Q.setValueAtTime(8, now + idx * 0.045);

        // Gentle envelope: instant soft attack, gentle exponential decay
        const startTime = now + idx * 0.045;
        const noteDuration = 0.8 + idx * 0.1;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.08 / (idx + 1), startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.00001, startTime + noteDuration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + noteDuration);
      });
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  // Soft subtle ping for heart/wishlist
  playTink() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, now); // A6
      osc.frequency.exponentialRampToValueAtTime(2637, now + 0.1); // E7

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.36);
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  // Celebratory luxury chord for promo code and booking
  playLuxurySuccess() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      // Majestic major 9th chord in high register
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];

      chord.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);

        const startTime = now + idx * 0.03;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(0.07, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.00001, startTime + 1.2);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + 1.3);
      });
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }
}

window.luxuryAudio = new LuxuryAudioService();
