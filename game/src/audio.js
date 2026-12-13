// WebAudio synth effects — no audio files.
let ctx = null;
export function ensureAudio(state) {
  if (state.muted) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(state, freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const ac = ensureAudio(state); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}
export const sfx = {
  cast: s => tone(s, 700, 0.35, 'sine', 0.06, -520),
  plip: s => tone(s, 420, 0.18, 'sine', 0.14, -260),
  bite: s => { tone(s, 1180, 0.12, 'triangle', 0.16); setTimeout(() => tone(s, 1560, 0.16, 'triangle', 0.16), 90); },
  hook: s => tone(s, 300, 0.2, 'square', 0.08, 500),
  splash: s => tone(s, 180, 0.4, 'sawtooth', 0.05, -110),
  coin: s => { tone(s, 1320, 0.1, 'triangle', 0.12); setTimeout(() => tone(s, 1760, 0.18, 'triangle', 0.12), 80); },
  snap: s => tone(s, 900, 0.25, 'square', 0.1, -760),
  click: s => tone(s, 880, 0.05, 'triangle', 0.06),
};
