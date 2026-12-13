// Tiny synthesized sound effects: a few WebAudio oscillators, no audio
// files. The context only starts after the player's first click or keypress,
// the way browsers like it.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card() { tone(520, 0.09, 'triangle', 0.08, 760); },
  hit() { tone(160, 0.14, 'square', 0.07, 70); tone(90, 0.18, 'sine', 0.14, 45); },
  bigHit() { tone(120, 0.25, 'square', 0.09, 50); tone(64, 0.3, 'sine', 0.18, 34); },
  ward() { tone(340, 0.16, 'sine', 0.1, 520); },
  heal() { tone(440, 0.2, 'sine', 0.09); tone(660, 0.26, 'sine', 0.09, null, 0.09); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.07, 110); },
  turn() { tone(392, 0.1, 'triangle', 0.07); tone(587, 0.14, 'triangle', 0.07, null, 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)); },
  coin() { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.06); },
  pick() { tone(587, 0.1, 'triangle', 0.08, 880); },
};
