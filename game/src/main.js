// Boot, state machine and frame loop for Glasswater Ledger.
import { SURFACE, PANEL_X, SPOTS } from './config.js';
import { newGame, nextDay, clockText } from './state.js';
import { spawnFish, updateFish, rollBite } from './fish-ai.js';
import { castDistance, castQuality, hookQuality, newFight, stepFight, fishValue } from './cast-reel.js';
import { gearOf, buyGear, logCatch } from './shop-log.js';
import { drawScene, rodTip } from './render-scene.js';
import { drawFish, drawLine, drawLure, splash } from './render-fish.js';
import { drawHud } from './render-hud.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, ensureAudio } from './audio.js';
import { clamp } from './random.js';

const params = new URLSearchParams(location.search);
const state = newGame(Number(params.get('seed') || 7));
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
spawnFish(state);
if (params.get('shot')) stageShot(state, params.get('shot'));

let holding = false, biteTimer = 0, pending = null, biteStart = 0;
function say(msg) { state.message = msg; }
const act = {
  press() {
    ensureAudio(state);
    if (state.shopOpen || state.helpOpen) return;
    if (state.dayOver) { nextDay(state); spawnFish(state); return; }
    if (state.phase === 'aim') { state.phase = 'charge'; state.power = 0; state.powerDir = 1; holding = true; }
    else if (state.phase === 'bite') hook();
    else if (state.phase === 'fight') holding = true;
    else if (state.phase === 'landed') { state.phase = 'aim'; state.landed = null; say('Hold SPACE to charge your cast'); }
  },
  release() {
    if (state.phase === 'charge' && holding) cast();
    holding = false;
  },
  spot(i) {
    if (state.phase !== 'aim') return;
    state.spot = SPOTS[i]; spawnFish(state); sfx.click(state);
    say(`${state.spot.name} — ${state.spot.hint}`);
  },
  shop() { if (state.phase === 'aim' || state.shopOpen) state.shopOpen = !state.shopOpen; },
  button(b) {
    ensureAudio(state);
    if (b.action === 'spot') act.spot(SPOTS.findIndex(s => s.id === b.id));
    if (b.action === 'buy') {
      const r = buyGear(state, b.kind, b.id);
      if (r.ok) { sfx.coin(state); say(r.why === 'bought' ? 'Bought and equipped!' : 'Equipped'); }
      else say('Not enough coins yet — catch more fish');
    }
  },
};
bindInput(canvas, state, act);

function cast() {
  const gear = gearOf(state);
  const dist = castDistance(state.power, gear.rod);
  const q = castQuality(state.power);
  state.castFrom = rodTip(state, performance.now() / 1000);
  state.castTo = { x: clamp(240 + dist, 380, PANEL_X - 70), y: SURFACE + 60 + state.spot.depth * 300 };
  state.castT = 0; state.phase = 'cast'; sfx.cast(state);
  say(q === 'sweet' ? 'Sweet cast — right into the spot!' : q === 'wild' ? 'Wild cast! It may snag…' : 'Cast away…');
  pending = rollBite(state, gear);
  if (q === 'wild' && state.rng() < state.spot.snag + 0.25) pending.snag = true;
}
function hook() {
  const quality = hookQuality(performance.now() - biteStart);
  if (quality === 'Late' && state.rng() < 0.6) {
    state.phase = 'aim'; state.lure = null; sfx.splash(state);
    say('Too late — it spat the hook. Cast again'); return;
  }
  state.fight = newFight(pending.species, pending.kg, gearOf(state), quality);
  state.phase = 'fight'; holding = false; sfx.hook(state);
  say(`${quality} hook! ${pending.species.name} on the line`);
}
function resolveFight() {
  const f = state.fight;
  if (f.done === 'landed') {
    const value = fishValue(f.species, f.kg, f.quality);
    const entry = { name: f.species.name, speciesId: f.species.id, color: f.species.body, kg: f.kg, value, time: clockText(state.hour) };
    logCatch(state, entry);
    state.landed = { ...entry, species: f.species, quality: f.quality };
    state.phase = 'landed'; sfx.coin(state); sfx.splash(state);
  } else {
    state.phase = 'aim';
    say(f.done === 'break' ? 'SNAP! The line broke — ease off during surges' : 'It slipped away — keep some tension on');
    sfx.snap(state);
  }
  state.fight = null; state.lure = null; state.hookedFish = null;
}
function update(dt, t) {
  if (state.paused || state.shot) return;
  state.hour += dt * (13.6 / 360); // a day in ~6 minutes
  if (state.hour >= 20 && !state.dayOver && state.phase === 'aim') { state.dayOver = true; state.shopOpen = false; }
  updateFish(state, dt, t);
  if (state.phase === 'charge') {
    state.power += state.powerDir * 85 * dt;
    if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.phase === 'cast') {
    state.castT += dt * 1.5;
    const k = Math.min(1, state.castT);
    state.lure = {
      x: state.castFrom.x + (state.castTo.x - state.castFrom.x) * k,
      y: state.castFrom.y + (state.castTo.y - state.castFrom.y) * k - Math.sin(k * Math.PI) * 130,
    };
    if (k >= 1) {
      if (pending.snag) { state.phase = 'aim'; state.lure = null; say('Snagged on the bottom — lure lost, cast again'); sfx.snap(state); }
      else { state.phase = 'wait'; state.interest = 0; biteTimer = pending.wait; sfx.plip(state); say('Wait for the bite… watch them circle'); }
    }
  } else if (state.phase === 'wait') {
    state.interest = clamp(state.interest + dt / Math.max(1, pending.wait), 0, 1);
    state.lure.y += Math.sin(t * 2) * 6 * dt;
    biteTimer -= dt;
    if (biteTimer <= 0) { state.phase = 'bite'; biteStart = performance.now(); sfx.bite(state); }
  } else if (state.phase === 'bite') {
    if (performance.now() - biteStart > 1100) {
      state.phase = 'aim'; state.lure = null; say('Missed it — the ripple fades. Cast again');
    }
  } else if (state.phase === 'fight' && state.fight) {
    stepFight(state.fight, dt, holding, state.rng);
    const f = state.fight;
    const fx = 300 + f.distance * 430, fy = SURFACE + 40 + f.species.depth * 260 - (f.distance < 0.35 ? 60 : 0);
    state.hookedFish = { s: f.species, x: fx, y: fy, leap: f.distance < 0.3 };
    state.lure = { x: fx + f.species.len * 0.42, y: fy };
    if (f.done) resolveFight();
  }
}
function render(t) {
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, state, t);
  for (const f of state.fish) drawFish(ctx, f.x, f.y, f.s.len * f.scale, f.dir, f.s, t, { phase: f.phase });
  const tip = rodTip(state, t);
  if (state.phase === 'aim' || state.phase === 'charge') {
    // aim arc preview
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([6, 8]); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(560, 40, clamp(state.aimX, 380, PANEL_X - 70), SURFACE + 30); ctx.stroke();
    ctx.setLineDash([]);
    drawLine(ctx, tip.x, tip.y, tip.x + 26, tip.y + 74, 6);
    drawLure(ctx, tip.x + 26, tip.y + 80, t, state.gear.lure);
  }
  if (state.lure && state.phase !== 'fight') {
    drawLine(ctx, tip.x, tip.y, state.lure.x, state.lure.y, state.phase === 'bite' ? 80 : 24);
    drawLure(ctx, state.lure.x, state.lure.y, t, state.gear.lure);
    if (state.phase === 'bite' || state.phase === 'wait') splash(ctx, state.lure.x, SURFACE + 4, t, state.phase === 'bite' ? 0.9 : 0.45);
  }
  if (state.phase === 'fight' && state.hookedFish) {
    const hf = state.hookedFish;
    drawFish(ctx, hf.x, hf.y, hf.s.len * 1.15, -1, hf.s, t, { thrash: true, tilt: hf.leap ? -0.5 : 0.15 });
    drawLine(ctx, tip.x, tip.y, hf.x - hf.s.len * 0.5, hf.y - 6, state.fight ? state.fight.tension : 60);
    splash(ctx, hf.x, SURFACE + 4, t, 1.15);
  }
  drawHud(ctx, state, t);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = state.shot ? 12.35 : now / 1000;
  update(dt, t); render(t);
  if (state.shot) document.documentElement.dataset.shotReady = 'true';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
