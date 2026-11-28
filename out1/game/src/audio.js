const TUNES = {
  gobble: [[0, 440, 0.09, 'triangle', 0.17, 240], [0.08, 395, 0.08, 'triangle', 0.15, 205], [0.15, 475, 0.13, 'sawtooth', 0.065, 230]],
  bell: [[0, 660, 0.8, 'sine', 0.23], [0, 1291, 0.44, 'sine', 0.12], [0, 1837, 0.25, 'sine', 0.06], [0.3, 660, 0.9, 'sine', 0.2], [0.3, 1291, 0.45, 'sine', 0.09]],
  hit: [[0, 155, 0.23, 'triangle', 0.24, 52], [0.04, 110, 0.15, 'square', 0.045, 43]],
  clear: [[0, 392, 0.17], [0.12, 494, 0.17], [0.24, 587, 0.33]],
  caught: [[0, 349, 0.19], [0.14, 294, 0.23], [0.32, 196, 0.43, 'triangle', 0.18, 130]],
  win: [[0, 392, 0.18], [0.13, 494, 0.18], [0.26, 587, 0.18], [0.39, 784, 0.52], [0.39, 494, 0.5, 'sine', 0.08], [0.39, 587, 0.5, 'sine', 0.08]],
};

export function createAudio() {
  let context;
  let master;
  let muted = false;

  function unlock() {
    const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.45;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function play(name) {
    const tune = TUNES[name === 'escaped' ? 'win' : name];
    if (!context || muted || !Array.isArray(tune)) return;
    const now = context.currentTime;
    for (const [offset, frequency, duration, type = 'triangle', volume = 0.17, end = frequency] of tune) {
      const start = now + offset;
      const stop = start + duration;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(end, stop);
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.linearRampToValueAtTime(volume, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.001, stop);
      oscillator.connect(envelope).connect(master);
      oscillator.start(start);
      oscillator.stop(stop);
    }
  }

  return {
    get muted() { return muted; },
    unlock,
    play,
    toggle() {
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.45, context.currentTime, 0.02);
    },
  };
}
