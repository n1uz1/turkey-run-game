const effects = {
  gobble: [[0, 0.12, 230, 152], [0.1, 0.11, 264, 143], [0.18, 0.16, 195, 90]],
  jump: [[0, 0.2, 175, 470]],
  corn: [[0, 0.09, 784, 880], [0.065, 0.15, 1175, 1175]],
  feather: [[0, 0.15, 523, 523], [0.07, 0.15, 659, 659], [0.15, 0.23, 1047, 1047]],
  bell: [[0, 0.55, 341, 339], [0, 0.72, 576, 574], [0, 0.28, 931, 928], [0.48, 0.68, 341, 339], [0.48, 0.78, 576, 574]],
  hit: [[0, 0.24, 171, 54]],
  caught: [[0, 0.23, 349, 311], [0.2, 0.26, 277, 230], [0.4, 0.5, 185, 122]],
  clear: [[0, 0.16, 392, 392], [0.12, 0.16, 494, 494], [0.24, 0.32, 587, 587]],
  win: [[0, 0.2, 392, 392], [0.14, 0.2, 494, 494], [0.28, 0.2, 587, 587], [0.42, 0.62, 784, 784], [0.42, 0.62, 494, 494], [0.42, 0.62, 587, 587]],
};

export function createAudio() {
  let context;
  let master;
  let muted = false;
  try { muted = localStorage.getItem('gobble-muted') === 'true'; } catch {}

  function unlock() {
    if (muted || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.44;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function play(name) {
    if (!context || muted) return;
    const type = name === 'hit' || name === 'caught' ? 'sawtooth'
      : name === 'gobble' ? 'square' : 'sine';
    for (const [delay, length, from, to] of effects[name]) {
      const start = context.currentTime + delay + 0.004;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, start);
      oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.exponentialRampToValueAtTime(type === 'sine' ? 0.18 : 0.08, start + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.001, start + length);
      oscillator.connect(envelope).connect(master);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(start);
      oscillator.stop(start + length + 0.01);
    }
  }

  return {
    unlock, play,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.44, context.currentTime, 0.015);
      try { localStorage.setItem('gobble-muted', String(muted)); } catch {}
      unlock();
    },
  };
}
