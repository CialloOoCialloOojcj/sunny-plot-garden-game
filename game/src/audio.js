// Sunny Plot — tiny WebAudio bleeps, generated, no audio files. One job: sound.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  plant() { tone(420, 0.09, 'triangle', 0.12); tone(640, 0.1, 'triangle', 0.1, 0.05); },
  water() { tone(900, 0.12, 'sine', 0.07); tone(700, 0.14, 'sine', 0.06, 0.07); tone(1100, 0.1, 'sine', 0.05, 0.14); },
  harvest() { tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.08); tone(784, 0.16, 'triangle', 0.12, 0.16); },
  coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.14, 'square', 0.05, 0.07); },
  day() { tone(392, 0.12, 'sine', 0.08); tone(523, 0.18, 'sine', 0.08, 0.1); },
  error() { tone(160, 0.15, 'sawtooth', 0.06); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.11)); },
};
