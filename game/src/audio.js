// THE PAPER ZOO — tiny original WebAudio motifs, synthesized only after a gesture.
export class PaperAudio {
  constructor(muted = false) {
    this.muted = muted;
    this.context = null;
    this.master = null;
    this.lastTick = -1;
  }

  unlock() {
    if (this.muted) return;
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      if (!this.context) {
        this.context = new Audio();
        this.master = this.context.createGain();
        this.master.gain.value = 0.18;
        this.master.connect(this.context.destination);
      }
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch {
      // An unavailable audio device does not interrupt the hunt.
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.18, this.context.currentTime, 0.025);
    }
    if (!muted) this.unlock();
  }

  note(frequency, duration = 0.15, delay = 0, volume = 0.4, type = 'sine') {
    if (this.muted || !this.context || !this.master) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(volume, now + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }

  find(combo = 1, golden = false) {
    const root = 440 * Math.pow(2, (Math.min(5, combo) - 1) / 12);
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      this.note(root * ratio, 0.26, i * 0.055, 0.24, 'triangle');
      this.note(root * ratio * 2, 0.15, i * 0.055, 0.05);
    });
    if (golden) this.note(1760, 0.6, 0.22, 0.16);
  }

  wrong() {
    if (this.muted || !this.context) return;
    this.note(92.5, 0.16, 0, 0.35, 'triangle');
    this.note(69.3, 0.18, 0.04, 0.2, 'sine');
  }

  hint() {
    [659.25, 880, 987.77, 1318.51, 1760].forEach((f, i) => {
      this.note(f, 0.38, i * 0.075, 0.12);
    });
  }

  tick(seconds) {
    const second = Math.ceil(seconds);
    if (second > 10 || second <= 0 || second === this.lastTick) return;
    this.lastTick = second;
    this.note(second <= 3 ? 660 : 440, 0.045, 0, 0.18, 'square');
  }

  victory() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    melody.forEach((f, i) => this.note(f, 0.35, i * 0.13, 0.26, 'triangle'));
    [261.63, 329.63, 392].forEach(f => this.note(f, 0.8, 0.4, 0.12));
  }

  defeat() {
    [392, 329.63, 261.63, 196].forEach((f, i) => {
      this.note(f, 0.34, i * 0.16, 0.17, 'triangle');
    });
  }

  ui() {
    this.note(660, 0.09, 0, 0.15, 'triangle');
    this.note(880, 0.09, 0.045, 0.12);
  }
}
