/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class RetroAudioSynth {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = false;
  public isMusicPlaying: boolean = false;

  // BGM states
  private bgmIntervalId: any = null;
  private currentStep: number = 0;
  private nextNoteTime: number = 0.0;
  private tempo: number = 120; // BPM
  private scheduleAheadTime: number = 0.1; // seconds
  private lastScheduledTime: number = 0.0;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    // Resume if suspended (browser security autoplays)
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Melodic details for a bouncy 16-step retro overworld loop
  // Bass arpeggios (C -> Am -> F -> G)
  private bassNotes = [
    130.81, 261.63, 130.81, 196.00, // C3, C4, C3, G3
    110.00, 220.00, 110.00, 164.81, // A2, A3, A2, E3
    87.31,  174.61, 87.31,  130.81, // F2, F3, F2, C3
    98.00,  196.00, 98.00,  146.83  // G2, G3, G2, D3
  ];

  // Whimsical counter-melody (C-major / A-minor pentatonic scale notes)
  private melodyNotes = [
    523.25, 0,      587.33, 659.25, // C5, -, D5, E5
    0,      523.25, 659.25, 783.99, // -, C5, E5, G5
    880.00, 0,      783.99, 659.25, // A5, -, G5, E5
    0,      523.25, 0,      493.88  // -, C5, -, B4
  ];

  startBGM() {
    this.initCtx();
    if (!this.ctx) return;
    
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    
    this.nextNoteTime = this.ctx.currentTime;
    this.currentStep = 0;

    // Schedule loop running every 50ms
    this.bgmIntervalId = setInterval(() => {
      this.scheduler();
    }, 50);
  }

  stopBGM() {
    this.isMusicPlaying = false;
    if (this.bgmIntervalId) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
  }

  private scheduler() {
    if (!this.ctx || this.isMuted) return;

    // Schedule ahead notes
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }
  }

  private advanceStep() {
    const secondsPerBeat = 60.0 / this.tempo;
    // Each step is an eighth note
    const stepDuration = secondsPerBeat / 2;
    this.nextNoteTime += stepDuration;
    this.currentStep = (this.currentStep + 1) % 16;
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || this.isMuted) return;

    try {
      // 1. Play Bass Synth note (Retro sub-bass triangle)
      const bassFreq = this.bassNotes[step];
      if (bassFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(bassFreq, time);

        // Slightly shorter bass notes for bouncy staccato feel
        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + 0.2);
      }

      // 2. Play sparse melody line (Retro square/sine chime)
      const melodyFreq = this.melodyNotes[step];
      // Only play on 58% of notes randomly or specific key steps to keep it pleasant
      if (melodyFreq > 0 && (step % 2 === 0 || step === 15)) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Safe warmth, rounded pulse
        osc.type = "sine";
        osc.frequency.setValueAtTime(melodyFreq, time);

        gain.gain.setValueAtTime(0.02, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + 0.3);
      }

      // 3. Simple retro hi-hat sound on even steps (white noise simulation with high frequency sine)
      if (step % 4 === 2) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(8000, time);

        gain.gain.setValueAtTime(0.015, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + 0.05);
      }
    } catch (e) {
      // Silent catch
    }
  }

  playCoin() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      // High frequency double chime
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(987.77, t); // B5
      osc.frequency.setValueAtTime(1318.51, t + 0.08); // E6

      gain.gain.setValueAtTime(0.08, t);
      gain.gain.setValueAtTime(0.08, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.35);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playJump() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle"; // Nice retro springy sound
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(700, t + 0.18);

      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.22);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playStomp() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.linearRampToValueAtTime(60, t + 0.12);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playKick() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.14);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playBreak() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Low frequency explosive rumble
      osc.type = "triangle";
      osc.frequency.setValueAtTime(100, t);
      osc.frequency.linearRampToValueAtTime(20, t + 0.12);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playHurt() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(330, t); // Discordant hums
      osc.frequency.setValueAtTime(220, t + 0.1);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.26);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  playWin() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4-E4-G4-C5-E5-G5-C6
      const durations = [0.06, 0.06, 0.06, 0.06, 0.06, 0.06, 0.3];

      let elapsed = 0;
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t + elapsed);

        gain.gain.setValueAtTime(0.1, t + elapsed);
        gain.gain.exponentialRampToValueAtTime(0.001, t + elapsed + durations[idx]);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(t + elapsed);
        osc.stop(t + elapsed + durations[idx]);

        elapsed += 0.07;
      });
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }
}

export const synths = new RetroAudioSynth();
