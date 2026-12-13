// HUD, ledger panel, shop, cards — interface stays out of the water.
import { W, H, PANEL_X, PALETTE, SPOTS, GEAR, SPECIES } from './config.js';
import { clockText, tod } from './state.js';
import { gearOf, DAY_GOAL, daySummary } from './shop-log.js';
import { drawFish } from './render-fish.js';

function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, s, x, y, size, color = PALETTE.ink, align = 'left', weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
export function drawHud(ctx, state, t) {
  state.buttons = [];
  // top bar
  rr(ctx, 14, 12, 660, 58, 14, 'rgba(255,246,227,0.94)', 'rgba(23,48,58,0.25)');
  text(ctx, 'GLASSWATER LEDGER', 30, 32, 21, PALETTE.deep);
  text(ctx, `Day ${state.day} · ${clockText(state.hour)} ${tod(state)}`, 30, 56, 16, '#5a6b72', 'left', 600);
  text(ctx, `CATCH ${state.catchCount}`, 330, 41, 27, PALETTE.coral);
  text(ctx, `● ${state.coins}c`, 520, 41, 27, '#b97d10');
  // spot tabs
  SPOTS.forEach((s, i) => {
    const x = 686 + i * 108, active = state.spot.id === s.id;
    rr(ctx, x, 12, 102, 58, 12, active ? PALETTE.teal : 'rgba(255,246,227,0.9)');
    text(ctx, `${i + 1}`, x + 51, 28, 15, active ? '#fff' : '#5a6b72', 'center');
    text(ctx, s.name.split(' ')[1] || s.name, x + 51, 50, 16, active ? '#fff' : PALETTE.ink, 'center');
    state.buttons.push({ x, y: 12, w: 102, h: 58, action: 'spot', id: s.id });
  });
  drawLedger(ctx, state);
  if (state.phase === 'charge' || state.phase === 'aim') drawPower(ctx, state);
  if (state.phase === 'wait') drawInterest(ctx, state);
  if (state.phase === 'bite') {
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y - 74, 30, 0, 7); ctx.fill();
    text(ctx, '!', state.lure.x, state.lure.y - 72, 42, '#fff', 'center', 900);
    text(ctx, 'HOOK IT — SPACE!', state.lure.x, state.lure.y - 118, 24, '#fff', 'center', 900);
  }
  if (state.phase === 'fight' && state.fight) drawTension(ctx, state);
  if (state.message) {
    rr(ctx, 238, 660, 540, 44, 12, 'rgba(10,42,54,0.82)');
    text(ctx, state.message, 508, 682, 19, '#fff6e3', 'center', 700);
  }
  text(ctx, 'SPACE cast/hook/reel · 1-3 spot · B shop · H help · M mute', 508, 716 - 8, 14, 'rgba(255,255,255,0.85)', 'center', 600);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.phase === 'landed' && state.landed) drawLanded(ctx, state, t);
  if (state.dayOver) drawDayEnd(ctx, state);
  if (state.helpOpen) drawHelp(ctx);
  if (state.paused) text(ctx, 'PAUSED — P to resume', 508, 360, 36, '#fff', 'center', 900);
}
function drawLedger(ctx, state) {
  const x = PANEL_X;
  ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, 0, W - x, H);
  ctx.fillStyle = PALETTE.wood; ctx.fillRect(x, 0, 6, H);
  text(ctx, 'DAY LOG', x + 22, 34, 26, PALETTE.deep);
  text(ctx, `${state.spot.name} · ${tod(state)}`, x + 22, 62, 15, '#7a6a4f', 'left', 600);
  let y = 96;
  if (!state.log.length) text(ctx, 'No catch yet —', x + 22, y, 16, '#8a7a5c', 'left', 600),
    text(ctx, 'the water is waiting.', x + 22, y + 22, 16, '#8a7a5c', 'left', 600), y += 52;
  for (const e of state.log.slice(0, 6)) {
    rr(ctx, x + 16, y - 18, W - x - 32, 42, 9, '#fffdf4', '#e4d3ac');
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(x + 36, y + 3, 10, 0, 7); ctx.fill();
    text(ctx, e.name, x + 54, y - 4, 16);
    text(ctx, `${e.kg.toFixed(1)}kg · ${e.time}`, x + 54, y + 14, 13, '#7a6a4f', 'left', 600);
    text(ctx, `+${e.value}c`, W - 24, y + 3, 18, '#b97d10', 'right');
    y += 50;
  }
  y += 6;
  rr(ctx, x + 16, y, W - x - 32, 64, 11, PALETTE.deep);
  text(ctx, 'DAY WORTH', x + 32, y + 20, 15, '#9fd8d2');
  text(ctx, `${state.dayWorth}c / ${DAY_GOAL}c goal`, x + 32, y + 46, 23, '#fff6e3');
  y += 82;
  text(ctx, 'SHOP — press B', x + 22, y, 19, PALETTE.deep); y += 26;
  const gear = gearOf(state);
  for (const [label, item] of [['Rod', gear.rod], ['Lure', gear.lure], ['Line', gear.line]]) {
    text(ctx, `${label}: ${item.name}`, x + 22, y, 15, PALETTE.ink, 'left', 600); y += 22;
  }
  y += 8;
  text(ctx, 'COLLECTION', x + 22, y, 17, PALETTE.deep); y += 30;
  SPECIES.forEach((s, i) => {
    const cx = x + 48 + (i % 3) * 74, cy = y + Math.floor(i / 3) * 52;
    ctx.globalAlpha = state.collection.includes(s.id) ? 1 : 0.22;
    drawFish(ctx, cx, cy, 56, 1, s, 2, { phase: i });
    ctx.globalAlpha = 1;
  });
}
function drawPower(ctx, state) {
  const x = 330, y = 596, w = 360;
  rr(ctx, x - 14, y - 34, w + 28, 66, 12, 'rgba(255,246,227,0.94)');
  text(ctx, state.phase === 'charge' ? 'RELEASE IN THE GREEN!' : 'CAST POWER — hold SPACE', x + w / 2, y - 16, 16, PALETTE.ink, 'center');
  rr(ctx, x, y, w, 18, 9, '#d8e4e0');
  rr(ctx, x + w * 0.62, y, w * 0.24, 18, 4, PALETTE.green);
  rr(ctx, x + w * 0.92, y, w * 0.08, 18, 4, PALETTE.red);
  if (state.phase === 'charge') rr(ctx, x, y, w * state.power / 100, 18, 9, PALETTE.coral);
}
function drawInterest(ctx, state) {
  const x = 380, y = 596, w = 260;
  rr(ctx, x - 14, y - 34, w + 28, 66, 12, 'rgba(255,246,227,0.92)');
  text(ctx, 'SOMETHING IS CIRCLING…', x + w / 2, y - 16, 16, PALETTE.ink, 'center');
  rr(ctx, x, y, w, 16, 8, '#d8e4e0');
  rr(ctx, x, y, w * Math.min(1, state.interest), 16, 8, PALETTE.gold);
}
function drawTension(ctx, state) {
  const f = state.fight, x = 280, y = 560, w = 460;
  rr(ctx, x - 16, y - 52, w + 32, 118, 14, 'rgba(255,246,227,0.95)', 'rgba(23,48,58,0.3)');
  text(ctx, f.surge ? 'IT SURGES — EASE OFF!' : 'HOLD to reel · keep tension in the green', x + w / 2, y - 32, 19, f.surge ? PALETTE.red : PALETTE.ink, 'center', 800);
  rr(ctx, x, y, w, 24, 10, '#d8e4e0');
  rr(ctx, x + w * 0.38, y, w * f.window / 100, 24, 4, PALETTE.green);
  rr(ctx, x + w * f.strength / 100, y - 4, 5, 32, 2, PALETTE.red);
  const tx = x + w * Math.min(1, f.tension / 100);
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath(); ctx.moveTo(tx, y - 8); ctx.lineTo(tx - 10, y - 24); ctx.lineTo(tx + 10, y - 24); ctx.closePath(); ctx.fill();
  text(ctx, 'TENSION', x, y + 42, 14, '#5a6b72');
  rr(ctx, x + 86, y + 34, 170, 13, 6, '#d8e4e0');
  rr(ctx, x + 86, y + 34, 170 * Math.max(0, f.stamina / 130), 13, 6, PALETTE.teal);
  text(ctx, 'FISH STAMINA', x + 268, y + 42, 14, '#5a6b72');
}
function drawShop(ctx, state) {
  rr(ctx, 120, 92, 780, 536, 20, 'rgba(253,243,218,0.98)', PALETTE.wood);
  text(ctx, 'TACKLE SHOP', 510, 130, 34, PALETTE.deep, 'center', 900);
  text(ctx, `You have ${state.coins}c · gear changes the cast, the bite and the fight`, 510, 164, 17, '#7a6a4f', 'center', 600);
  let y = 196;
  for (const kind of ['rods', 'lures', 'lines']) {
    text(ctx, kind.toUpperCase(), 152, y, 18, PALETTE.teal); y += 8;
    GEAR[kind].forEach((item, i) => {
      const x = 152 + i * 248, owned = state.owned.includes(item.id);
      const equipped = state.gear[kind.slice(0, -1)] === item.id;
      rr(ctx, x, y, 232, 108, 13, equipped ? '#e3f2e4' : '#fffdf4', equipped ? PALETTE.green : '#e4d3ac');
      text(ctx, item.name, x + 16, y + 24, 18);
      text(ctx, item.desc, x + 16, y + 52, 12.5, '#5a6b72', 'left', 600);
      text(ctx, equipped ? 'EQUIPPED' : owned ? 'Click to equip' : `${item.price}c`, x + 16, y + 86, 18, equipped ? PALETTE.green : '#b97d10');
      state.buttons.push({ x, y, w: 232, h: 108, action: 'buy', kind, id: item.id });
    });
    y += 132;
  }
  text(ctx, 'B / Esc to close', 510, 606, 16, '#7a6a4f', 'center', 600);
}
function drawLanded(ctx, state, t) {
  const e = state.landed;
  rr(ctx, 250, 150, 520, 360, 22, 'rgba(253,243,218,0.97)', PALETTE.wood);
  text(ctx, e.quality === 'PERFECT' ? 'PERFECT CATCH!' : 'LANDED!', 510, 192, 34, PALETTE.coral, 'center', 900);
  drawFish(ctx, 510, 306, 252, 1, e.species, t, { thrash: true });
  text(ctx, `${e.name} · ${e.kg.toFixed(1)} kg`, 510, 392, 30, PALETTE.deep, 'center', 900);
  text(ctx, `Sold for ${e.value}c · catch #${state.catchCount} · day worth ${state.dayWorth}c`, 510, 432, 19, '#5a6b72', 'center', 700);
  text(ctx, 'SPACE to cast again', 510, 476, 18, PALETTE.teal, 'center', 800);
}
function drawDayEnd(ctx, state) {
  const s = daySummary(state);
  rr(ctx, 250, 140, 520, 400, 22, 'rgba(253,243,218,0.98)', PALETTE.wood);
  text(ctx, `DAY ${state.day} — THE LEDGER CLOSES`, 510, 190, 30, PALETTE.deep, 'center', 900);
  text(ctx, `Caught ${s.caught} fish · ${s.species}/6 species`, 510, 252, 23, PALETTE.ink, 'center');
  text(ctx, `Day worth ${s.worth}c ${s.goalMet ? '— goal met!' : `of ${s.goal}c goal`}`, 510, 300, 23, s.goalMet ? PALETTE.green : PALETTE.ink, 'center');
  text(ctx, `Best: ${s.best}`, 510, 348, 21, PALETTE.ink, 'center');
  text(ctx, `Coins ${state.coins}c · gear and collection carry over`, 510, 396, 18, '#5a6b72', 'center', 600);
  text(ctx, 'SPACE for the next dawn', 510, 472, 20, PALETTE.teal, 'center', 800);
}
function drawHelp(ctx) {
  rr(ctx, 210, 110, 600, 470, 20, 'rgba(253,243,218,0.98)', PALETTE.wood);
  text(ctx, 'HOW TO FISH', 510, 152, 32, PALETTE.deep, 'center', 900);
  const lines = [
    'Hold SPACE / mouse — charge the cast, release in the green.',
    'Wait while fish circle the lure. On "!" press SPACE fast:',
    'a PERFECT hook pays 25% more.',
    'Fight: HOLD to reel, RELEASE when it surges.',
    'Keep tension in the green to drain stamina;',
    'past the red line it snaps, too slack and it escapes.',
    'Spots (1-3) and time of day change which species bite.',
    'Sell every catch automatically; spend coins in the shop (B)',
    'on rods, lures and lines that change the game.',
    'Goal: make the day worth 300c before dark.',
  ];
  lines.forEach((l, i) => text(ctx, l, 510, 206 + i * 36, 19, PALETTE.ink, 'center', 600));
}
