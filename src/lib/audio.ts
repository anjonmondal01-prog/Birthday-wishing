/**
 * Lightweight Web Audio API sound & music-box birthday chime synthesizer.
 * Zero external audio assets required; unlocks cleanly on user interaction.
 */
class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private triggeredCues = new Set<string>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public resetCues() {
    this.triggeredCues.clear();
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public updateForTime(t: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;

    // Pot clink onto ceramic plate (~1.25s)
    if (t >= 1.25 && t < 1.5 && !this.triggeredCues.has('clink')) {
      this.triggeredCues.add('clink');
      this.playTone(980, 0.14, 'triangle', 0.06);
      this.playTone(1480, 0.1, 'sine', 0.04, 0.04);
    }

    // Gentle spoon stirring taps (4.5s, 5.1s, 5.7s, 6.2s)
    const stirCues = [4.5, 5.1, 5.7, 6.2];
    stirCues.forEach((cue, i) => {
      const key = `stir-${i}`;
      if (t >= cue && t < cue + 0.25 && !this.triggeredCues.has(key)) {
        this.triggeredCues.add(key);
        this.playTone(1320 + i * 90, 0.12, 'sine', 0.035);
      }
    });

    // Amazed "Ooh!" sparkle (6.7s)
    if (t >= 6.7 && t < 7.0 && !this.triggeredCues.has('ooh')) {
      this.triggeredCues.add('ooh');
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone(f, 0.28, 'sine', 0.055, idx * 0.07);
      });
    }

    // Pot reveal celebratory Happy Birthday music-box motif (9.1s - 18.0s)
    const melody: Array<[number, number, number]> = [
      [9.1, 392.0, 0.3], // G4
      [9.45, 392.0, 0.25], // G4
      [9.75, 440.0, 0.45], // A4
      [10.25, 392.0, 0.45], // G4
      [10.75, 523.25, 0.45], // C5
      [11.25, 493.88, 0.85], // B4
      [12.3, 392.0, 0.3], // G4
      [12.65, 392.0, 0.25], // G4
      [12.95, 440.0, 0.45], // A4
      [13.45, 392.0, 0.45], // G4
      [13.95, 587.33, 0.45], // D5
      [14.45, 523.25, 0.85], // C5
      [16.0, 523.25, 0.35], // C5
      [16.4, 659.25, 0.45], // E5
      [16.9, 783.99, 0.65], // G5
      [17.6, 1046.5, 1.1], // C6
    ];

    melody.forEach(([cue, freq, dur], idx) => {
      const key = `mel-${idx}`;
      if (t >= cue && t < cue + 0.25 && !this.triggeredCues.has(key)) {
        this.triggeredCues.add(key);
        this.playTone(freq, dur, 'sine', 0.065);
      }
    });
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
