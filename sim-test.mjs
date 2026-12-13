// Balance + logic sim for Glasswater Ledger (node sim-test.mjs).
import { SPECIES, SPOTS, GEAR, speciesFor, timeOfDay } from './game/src/config.js';
import { makeRng, pickWeighted } from './game/src/random.js';
import { castDistance, castQuality, hookQuality, newFight, stepFight, fishValue } from './game/src/cast-reel.js';
import { buyGear, logCatch, daySummary, gearOf } from './game/src/shop-log.js';
import { newGame } from './game/src/state.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };

// RNG determinism
const a = makeRng(7), b = makeRng(7);
ok('rng deterministic', [a(), a(), a()].join() === [b(), b(), b()].join());
// species pools per spot/time non-empty, eel only deep+night-weighted
for (const spot of SPOTS) for (const tod of ['dawn', 'day', 'dusk', 'night'])
  ok(`pool ${spot.id}/${tod}`, speciesFor(spot.id, tod).length >= 2);
ok('eel deep only', !speciesFor('shallows', 'night').some(i => i.s.id === 'eel'));
ok('timeOfDay', timeOfDay(7) === 'dawn' && timeOfDay(12) === 'day' && timeOfDay(18) === 'dusk' && timeOfDay(19.5) === 'night');
// cast model
ok('cast distance grows with power+rod', castDistance(80, GEAR.rods[2]) > castDistance(80, GEAR.rods[0]) && castDistance(80, GEAR.rods[0]) > castDistance(30, GEAR.rods[0]));
ok('cast quality zones', castQuality(70) === 'sweet' && castQuality(97) === 'wild' && castQuality(10) === 'short');
ok('hook quality', hookQuality(200) === 'PERFECT' && hookQuality(600) === 'Good' && hookQuality(900) === 'Late');
ok('perfect pays more', fishValue(SPECIES[4], 3, 'PERFECT') > fishValue(SPECIES[4], 3, 'Good'));

// fight sim: reading policy (reel unless surge / tension high) lands most fish
function simulate(policy, gear, trials = 300) {
  const rng = makeRng(42); let landed = 0;
  for (let i = 0; i < trials; i++) {
    const s = SPECIES[i % SPECIES.length];
    const kg = s.kg[0] + rng() * (s.kg[1] - s.kg[0]);
    const f = newFight(s, kg, gear, 'Good');
    for (let step = 0; step < 60 * 90 && !f.done; step++)
      stepFight(f, 1 / 60, policy(f), rng);
    if (f.done === 'landed') landed++;
  }
  return landed / trials;
}
const starter = { rod: GEAR.rods[0], lure: GEAR.lures[0], line: GEAR.lines[0] };
const best = { rod: GEAR.rods[2], lure: GEAR.lures[2], line: GEAR.lines[2] };
const reading = f => !f.surge && f.tension < 38 + f.window - 4;
const mashing = () => true;
const idle = () => false;
const rRead = simulate(reading, starter), rMash = simulate(mashing, starter), rIdle = simulate(idle, starter);
console.log(`fight landing rates: reading=${rRead.toFixed(2)} mashing=${rMash.toFixed(2)} idle=${rIdle.toFixed(2)}`);
ok('reading beats mashing', rRead > rMash + 0.15);
ok('idle never lands', rIdle === 0);
ok('reading lands majority with starter gear', rRead > 0.55);
ok('best gear >= starter for reading', simulate(reading, best) >= rRead - 0.02);

// economy: a day of reading-policy catches can afford mid gear
{
  const st = newGame(3); const rng = makeRng(9);
  for (let i = 0; i < 14; i++) {
    const s = pickWeighted(rng, speciesFor(SPOTS[i % 3].id, 'dusk', 0.1));
    const kg = s.kg[0] + rng() * (s.kg[1] - s.kg[0]);
    logCatch(st, { name: s.name, speciesId: s.id, color: s.body, kg, value: fishValue(s, kg, 'Good'), time: '18:00' });
  }
  console.log(`economy sim: 14 catches worth=${st.dayWorth}c coins=${st.coins}c species=${st.collection.length}`);
  ok('day worth accumulates', st.dayWorth > 200 && st.catchCount === 14);
  ok('can afford bamboo rod', buyGear(st, 'rods', 'bamboo').ok && gearOf(st).rod.id === 'bamboo');
  ok('cannot overspend', !buyGear(st, 'lines', 'silk').ok || st.coins >= 0);
  ok('summary shape', daySummary(st).caught === 14);
}
console.log(`sim-test: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
