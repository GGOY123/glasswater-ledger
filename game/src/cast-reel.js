// Cast physics and the tension fight model — pure, sim-tested.
import { clamp } from './random.js';

export function castDistance(power, rod) { // power 0..100 -> landing x offset from dock
  return 180 + (power / 100) * 560 * rod.power;
}
export function castQuality(power) {
  if (power >= 62 && power <= 86) return 'sweet';
  if (power > 92) return 'wild';
  if (power < 30) return 'short';
  return 'fair';
}
export function hookQuality(reactionMs) {
  if (reactionMs <= 280) return 'PERFECT';
  if (reactionMs <= 750) return 'Good';
  return 'Late';
}
export function newFight(species, kg, gear, quality) {
  return {
    species, kg, tension: 34, stamina: 55 + kg * 14 * species.fight,
    distance: 1, surge: 0, surgeTimer: 1.6, slack: 0, greenTime: 0,
    window: gear.rod.window, strength: gear.line.strength,
    quality, done: null, dir: 1,
  };
}
// One fight step. Reeling into a surge spikes tension; easing during a surge
// is the read. Green zone = tension inside [38, 38+window].
export function stepFight(f, dt, reeling, rng) {
  if (f.done) return f;
  f.surgeTimer -= dt;
  if (f.surgeTimer <= 0) {
    f.surge = f.surge > 0 ? 0 : 1;
    f.surgeTimer = f.surge ? 0.9 + rng() * 0.7 : 1.3 + rng() * 1.4;
    if (f.surge) f.dir = rng() < 0.5 ? -1 : 1;
  }
  const surgePull = f.surge ? 26 * f.species.fight : 5;
  if (reeling) f.tension += (30 + surgePull) * dt;
  else f.tension -= (f.surge ? 16 : 26) * dt;
  f.tension = clamp(f.tension, 0, 110);
  const inGreen = f.tension >= 38 && f.tension <= 38 + f.window;
  if (inGreen) {
    f.greenTime += dt;
    f.stamina -= (reeling ? 13 : 6) * dt;
    if (reeling) f.distance -= 0.055 * dt * (f.quality === 'PERFECT' ? 1.25 : 1);
  } else if (f.tension < 14) {
    f.slack += dt;
    f.distance += 0.02 * dt;
  } else f.slack = Math.max(0, f.slack - dt * 2);
  if (f.tension >= f.strength + 18) f.done = 'break';
  else if (f.slack > 2.6) f.done = 'escape';
  else if (f.stamina <= 0 || f.distance <= 0.12) f.done = 'landed';
  f.distance = clamp(f.distance, 0.1, 1.15);
  return f;
}
export function fishValue(species, kg, quality) {
  const mult = quality === 'PERFECT' ? 1.25 : 1;
  return Math.round(species.value * kg * mult);
}
