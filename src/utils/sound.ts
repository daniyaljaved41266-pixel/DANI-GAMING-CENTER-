class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08
  ) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

      gain.gain.setValueAtTime(gainLevel, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Ignore audio errors on blocked autoplay environments
    }
  }

  public click() {
    this.tone(540, 260, 0.06, 'sine', 0.05);
  }

  public slash() {
    this.tone(680, 140, 0.12, 'sawtooth', 0.07);
  }

  public hit() {
    this.tone(240, 75, 0.14, 'square', 0.09);
  }

  public score() {
    this.tone(520, 880, 0.11, 'triangle', 0.07);
  }

  public boost() {
    this.tone(180, 640, 0.22, 'sawtooth', 0.06);
  }

  public shot() {
    this.tone(360, 58, 0.09, 'sawtooth', 0.1);
  }

  public reload() {
    this.tone(300, 480, 0.08, 'square', 0.05);
    setTimeout(() => this.tone(480, 620, 0.07, 'square', 0.05), 90);
  }

  public banish() {
    this.tone(320, 720, 0.18, 'sine', 0.07);
  }

  public damage() {
    this.tone(140, 42, 0.22, 'sawtooth', 0.12);
  }

  public gameOver() {
    this.tone(220, 140, 0.18, 'triangle', 0.09);
    setTimeout(() => this.tone(160, 70, 0.34, 'sawtooth', 0.09), 150);
  }
}

export const sound = new SoundEngine();
