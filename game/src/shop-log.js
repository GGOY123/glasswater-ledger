// Shop purchases, the day log, and what the day was worth — pure logic.
import { GEAR } from './config.js';

export function gearOf(state) {
  return {
    rod: GEAR.rods.find(g => g.id === state.gear.rod),
    lure: GEAR.lures.find(g => g.id === state.gear.lure),
    line: GEAR.lines.find(g => g.id === state.gear.line),
  };
}
export function buyGear(state, kind, id) {
  const item = GEAR[kind].find(g => g.id === id);
  if (!item) return { ok: false, why: 'unknown' };
  if (state.owned.includes(id)) { state.gear[kind.slice(0, -1)] = id; return { ok: true, why: 'equipped' }; }
  if (state.coins < item.price) return { ok: false, why: 'coins' };
  state.coins -= item.price;
  state.owned.push(id);
  state.gear[kind.slice(0, -1)] = id;
  return { ok: true, why: 'bought' };
}
export function logCatch(state, entry) {
  state.log.unshift(entry);
  state.catchCount += 1;
  state.coins += entry.value;
  state.dayWorth += entry.value;
  if (!state.collection.includes(entry.speciesId)) state.collection.push(entry.speciesId);
  if (!state.best || entry.kg > state.best.kg) state.best = entry;
  return entry;
}
export const DAY_GOAL = 300;
export function daySummary(state) {
  return {
    caught: state.catchCount, worth: state.dayWorth, goal: DAY_GOAL,
    goalMet: state.dayWorth >= DAY_GOAL,
    species: state.collection.length,
    best: state.best ? `${state.best.name} ${state.best.kg.toFixed(1)}kg` : '—',
  };
}
