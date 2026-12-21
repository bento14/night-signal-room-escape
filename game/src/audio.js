// audio.js — tiny WebAudio synth: every sound is made here, no files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const c = ensure();
  if (!c) return;
  const osc = c.createOscillator();
  const amp = c.createGain();
  const t = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const SOUNDS = {
  click: () => tone(660, 0, 0.07, 'triangle', 0.08),
  beep: () => tone(880, 0, 0.09, 'square', 0.05),
  paper: () => { tone(320, 0, 0.12, 'triangle', 0.05); tone(420, 0.07, 0.12, 'triangle', 0.04); },
  dial: () => { tone(240, 0, 0.06, 'square', 0.06); tone(360, 0.05, 0.08, 'square', 0.05); },
  lever: () => { tone(120, 0, 0.22, 'sawtooth', 0.10); tone(90, 0.16, 0.26, 'sawtooth', 0.12); },
  bad: () => { tone(150, 0, 0.28, 'sawtooth', 0.10); tone(138, 0.1, 0.3, 'sawtooth', 0.10); },
  good: () => { tone(523, 0, 0.16, 'triangle', 0.11); tone(659, 0.11, 0.16, 'triangle', 0.11);
    tone(784, 0.22, 0.3, 'triangle', 0.12); },
};

export function playSound(name) {
  if (name && SOUNDS[name]) {
    try { SOUNDS[name](); } catch { /* sound is decoration, never fatal */ }
  }
}
