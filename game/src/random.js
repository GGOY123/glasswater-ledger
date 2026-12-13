// Deterministic seeded RNG (mulberry32) so shots and sims reproduce.
export function makeRng(seed = 7) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export function pickWeighted(rng, items) {
  const total = items.reduce((sum, i) => sum + i.w, 0);
  let r = rng() * total;
  for (const i of items) { r -= i.w; if (r <= 0) return i.s; }
  return items[items.length - 1].s;
}
