// Ambient fish: spawn by spot+time, swim, investigate the lure, bite.
import { SURFACE, PANEL_X, speciesFor } from './config.js';
import { pickWeighted, clamp } from './random.js';

export function spawnFish(state, count = 7) {
  const pool = speciesFor(state.spot.id, state.hour < 8 ? 'dawn' : state.hour < 16.5 ? 'day' : state.hour < 19 ? 'dusk' : 'night');
  state.fish = [];
  for (let i = 0; i < count; i++) {
    const s = pickWeighted(state.rng, pool);
    state.fish.push({
      s, x: 300 + state.rng() * (PANEL_X - 380),
      y: SURFACE + 70 + s.depth * 330 + (state.rng() - 0.5) * 70,
      dir: state.rng() < 0.5 ? -1 : 1, speed: 14 + state.rng() * 26,
      phase: state.rng() * 9, scale: 0.55 + state.rng() * 0.5, mood: 'cruise',
    });
  }
}
export function updateFish(state, dt, t) {
  for (const f of state.fish) {
    if (state.lure && state.phase === 'wait' && f.mood !== 'hooked') {
      const dx = state.lure.x - f.x, dy = state.lure.y - f.y;
      if (Math.abs(dx) < 300 && state.interest > 0.25) {
        f.mood = 'curious';
        f.x += clamp(dx, -1, 1) * 42 * dt;
        f.y += clamp(dy, -1, 1) * 26 * dt;
        f.dir = dx >= 0 ? 1 : -1;
        continue;
      }
    }
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(t * 1.4 + f.phase) * 7 * dt;
    if (f.x < 290) f.dir = 1;
    if (f.x > PANEL_X - 90) f.dir = -1;
    f.y = clamp(f.y, SURFACE + 46, 668);
  }
}
export function rollBite(state, gear) {
  const pool = speciesFor(state.spot.id, state.hour < 8 ? 'dawn' : state.hour < 16.5 ? 'day' : state.hour < 19 ? 'dusk' : 'night', gear.lure.rare);
  const s = pickWeighted(state.rng, pool);
  const kg = s.kg[0] + state.rng() * (s.kg[1] - s.kg[0]);
  const wait = (2.2 + state.rng() * 4.5) / (state.spot.bite * gear.lure.bite);
  return { species: s, kg, wait };
}
