// STARFALL HARVEST — synthesized sound. No audio files: every effect is
// a small WebAudio oscillator/envelope, built on first user gesture.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    catchShard(combo) {
      const base = 520 + Math.min(combo, 8) * 55;
      tone(base, 0.09, 'sine', 0.22);
      tone(base * 1.5, 0.12, 'triangle', 0.14, base * 2);
    },
    catchGolden() {
      [880, 1108, 1318, 1760].forEach((f, i) => {
        setTimeout(() => tone(f, 0.12, 'sine', 0.2), i * 55);
      });
    },
    graze() {
      tone(1400, 0.05, 'sine', 0.1, 1900);
    },
    bombHit() {
      noise(0.35, 0.5, 900);
      tone(160, 0.4, 'sawtooth', 0.3, 40);
    },
    powerUp() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => tone(f, 0.1, 'triangle', 0.18), i * 60);
      });
    },
    waveClear() {
      [392, 523, 659, 784].forEach((f, i) => {
        setTimeout(() => tone(f, 0.14, 'triangle', 0.2), i * 70);
      });
    },
    waveStart() {
      tone(330, 0.12, 'square', 0.1, 660);
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => {
        setTimeout(() => tone(f, 0.28, 'triangle', 0.22), i * 180);
      });
    },
    lifeLost() {
      tone(220, 0.3, 'sawtooth', 0.2, 90);
    },
  };
}
