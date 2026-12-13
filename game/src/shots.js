// Deterministic staged scenes through real game state (for screenshots).
import { SPECIES, SPOTS } from './config.js';
import { newFight } from './cast-reel.js';
import { gearOf } from './shop-log.js';
import { spawnFish } from './fish-ai.js';

const byId = id => SPECIES.find(s => s.id === id);
function seedLedger(state) {
  state.catchCount = 7; state.coins = 96; state.dayWorth = 168;
  state.collection = ['trout', 'perch', 'pike', 'carp'];
  state.log = [
    { name: 'Sun Carp', speciesId: 'carp', color: byId('carp').body, kg: 2.8, value: 70, time: '17:42' },
    { name: 'Ember Trout', speciesId: 'trout', color: byId('trout').body, kg: 1.9, value: 21, time: '17:15' },
    { name: 'Reed Pike', speciesId: 'pike', color: byId('pike').body, kg: 3.4, value: 34, time: '16:58' },
    { name: 'Glass Perch', speciesId: 'perch', color: byId('perch').body, kg: 0.9, value: 7, time: '16:31' },
  ];
}
export function stageShot(state, shot) {
  state.shot = shot;
  seedLedger(state);
  if (shot === 'cover') {
    state.hour = 17.8; state.spot = SPOTS[2]; state.phase = 'fight';
    state.gear = { rod: 'bamboo', lure: 'spoon', line: 'braid' };
    state.owned = ['willow', 'bamboo', 'worm', 'spoon', 'cotton', 'braid'];
    spawnFish(state, 6);
    const s = byId('trout');
    state.fight = newFight(s, 2.6, gearOf(state), 'PERFECT');
    state.fight.tension = 52; state.fight.stamina = 62; state.fight.distance = 0.55; state.fight.surge = 1;
    state.lure = { x: 648, y: 238 };
    state.hookedFish = { s, x: 648, y: 232, leap: true };
    state.message = 'Ember Trout on the line — ease off, it surges!';
  } else if (shot === 'bite') {
    state.hour = 6.9; state.spot = SPOTS[0]; state.phase = 'bite';
    state.catchCount = 3; state.dayWorth = 54; state.coins = 82;
    spawnFish(state, 7);
    state.lure = { x: 640, y: 430 }; state.interest = 0.92;
    state.fish[0] = { s: byId('perch'), x: 520, y: 448, dir: 1, speed: 0, phase: 1, scale: 0.95, mood: 'curious' };
    state.fish[1] = { s: byId('trout'), x: 790, y: 398, dir: -1, speed: 0, phase: 3, scale: 0.9, mood: 'curious' };
    state.fish[2] = { s: byId('pike'), x: 700, y: 540, dir: -1, speed: 0, phase: 5, scale: 0.85, mood: 'cruise' };
    state.log = state.log.slice(2).map((e,i)=>({...e, time: i? '06:18':'06:41'}));
    state.message = 'Glass Perch takes the worm!';
  } else if (shot === 'shop') {
    state.hour = 12.4; state.spot = SPOTS[1]; state.phase = 'aim'; state.shopOpen = true;
    state.coins = 268;
    state.owned = ['willow', 'bamboo', 'worm', 'spoon', 'cotton'];
    state.gear = { rod: 'bamboo', lure: 'spoon', line: 'cotton' };
    spawnFish(state, 6);
    state.message = 'Spend the day\'s worth on better gear';
  } else if (shot === 'landed') {
    state.hour = 18.6; state.spot = SPOTS[1]; state.phase = 'landed';
    spawnFish(state, 5);
    const s = byId('carp');
    state.landed = { species: s, name: s.name, speciesId: s.id, color: s.body, kg: 3.6, value: 90, quality: 'PERFECT', time: '18:36' };
    state.message = 'The ledger grows — one more cast before dark?';
  }
}
