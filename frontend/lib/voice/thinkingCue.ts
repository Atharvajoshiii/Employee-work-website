/**
 * A very soft two-note blip that repeats while PinePal is waiting on a tool, so the pause
 * feels like "working" rather than a freeze. Quiet by design; it never plays while the model is speaking.
 */
export class ThinkingCue {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  start() {
    if (this.timer) return;
    try {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
    } catch {
      return; // audio cue is optional
    }
    this.blip();
    this.timer = setInterval(() => this.blip(), 1300);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  close() {
    this.stop();
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }

  private blip() {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed") return;
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.03, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    gain.connect(ctx.destination);
    [[523.25, 0], [659.25, 0.11]].forEach(([freq, offset]) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.2);
    });
  }
}
