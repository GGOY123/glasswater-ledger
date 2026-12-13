// Whole-game state: day clock, spot, gear, log, collection.
import { makeRng } from './random.js';
import { SPOTS, timeOfDay } from './config.js';

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed), seed, phase: 'aim', // aim charge cast wait bite fight landed
    hour: 6.4, day: 1, spot: SPOTS[0], coins: 40, catchCount: 0, dayWorth: 0,
    log: [], collection: [], best: null,
    gear: { rod: 'willow', lure: 'worm', line: 'cotton' },
    owned: ['willow', 'worm', 'cotton'],
    aimX: 640, power: 0, powerDir: 1, lure: null, fish: [], fight: null,
    biteAt: 0, biteWindow: 0, interest: 0, message: 'Hold SPACE to charge your cast',
    messageT: 0, shopOpen: false, helpOpen: false, paused: false, muted: false,
    landed: null, dayOver: false, buttons: [], particles: [], ripples: [],
    castT: 0, castFrom: null, castTo: null, shake: 0, shot: null,
  };
}
export const tod = state => timeOfDay(state.hour);
export function clockText(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function nextDay(state) {
  state.day += 1; state.hour = 6.4; state.dayWorth = 0; state.catchCount = 0;
  state.log = []; state.best = null; state.dayOver = false; state.phase = 'aim';
  state.fight = null; state.lure = null;
  state.message = `Day ${state.day} — the ledger opens clean`;
}
