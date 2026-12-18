// sounds for the game
// I used the Web Audio API so I don't need any mp3 files

export default class SoundManager {
  constructor() {
    this.ctx = null;
  }

  // browsers block audio until the user clicks something,
  // so I create the context the first time we need a sound
  getContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // plays one beep
  beep(freq, delay, length, type = "sine") {
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.value = freq;

    // fade out so it doesn't click at the end
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length);
  }

  playCorrect() {
    // 3 notes going up
    this.beep(523, 0, 0.15);
    this.beep(659, 0.12, 0.15);
    this.beep(784, 0.24, 0.3);
  }

  playWrong() {
    // 2 low notes going down
    this.beep(220, 0, 0.2, "sawtooth");
    this.beep(150, 0.18, 0.35, "sawtooth");
  }

  playTimeUp() {
    this.beep(300, 0, 0.15, "square");
    this.beep(300, 0.25, 0.15, "square");
    this.beep(200, 0.5, 0.4, "square");
  }
}
