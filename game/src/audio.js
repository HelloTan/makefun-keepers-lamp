// The Keeper's Lamp — a few soft sounds, synthesised with WebAudio, no
// files: a click, a pickup chime, and a warm chord when the lamp catches.
// Created lazily on the first gesture, so a quiet page stays quiet.
let context = null;

function audio() {
  if (context) return context;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    context = new AC();
  } catch {
    context = null;
  }
  return context;
}

function tone(when, frequency, duration, type = 'sine', volume = 0.08) {
  const ctx = audio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ctx.currentTime + when);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + duration + 0.05);
}

/** Play a named sound. Unknown names and a missing AudioContext are silent. */
export function playSound(name) {
  if (name === 'click') tone(0, 660, 0.08, 'triangle', 0.05);
  else if (name === 'select') tone(0, 520, 0.1, 'triangle', 0.06);
  else if (name === 'step') tone(0, 300, 0.05, 'sine', 0.02);
  else if (name === 'begin') {
    tone(0, 392, 0.25);
    tone(0.09, 523, 0.3);
  } else if (name === 'take') {
    tone(0, 587, 0.15);
    tone(0.08, 880, 0.25);
  } else if (name === 'lit') {
    tone(0, 262, 0.8, 'sine', 0.07);
    tone(0.1, 330, 0.8, 'sine', 0.07);
    tone(0.2, 392, 1.0, 'sine', 0.07);
    tone(0.3, 523, 1.1, 'sine', 0.06);
  }
}
