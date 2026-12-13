// Sky, shore, dock, angler, water body and underwater decor.
import { W, H, SURFACE, PANEL_X } from './config.js';
import { tod } from './state.js';

const SKIES = {
  dawn: ['#ffd9a0', '#ffb08a', '#7ec8c0', '#0e7c86', '#073b4c'],
  day: ['#bfeaff', '#8fd8ef', '#4fb3bf', '#0e7c86', '#06455c'],
  dusk: ['#ff9e7a', '#e86a7a', '#5b7fa6', '#14586e', '#062f42'],
  night: ['#1d2b53', '#27436e', '#1c4a63', '#0b3d55', '#04222f'],
};
export function drawScene(ctx, state, t) {
  const sky = SKIES[tod(state)];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, sky[0]); g.addColorStop(SURFACE / H, sky[1]);
  g.addColorStop(SURFACE / H + 0.02, sky[2]); g.addColorStop(0.72, sky[3]); g.addColorStop(1, sky[4]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_X, H);
  // sun / moon
  const sunX = 760, sunY = tod(state) === 'night' ? 74 : tod(state) === 'day' ? 66 : 150;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  sg.addColorStop(0, tod(state) === 'night' ? 'rgba(240,245,255,0.95)' : 'rgba(255,236,170,0.98)');
  sg.addColorStop(0.28, 'rgba(255,210,130,0.55)'); sg.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 130, 0, 7); ctx.fill();
  ctx.fillStyle = tod(state) === 'night' ? '#eef3ff' : '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, tod(state) === 'night' ? 26 : 38, 0, 7); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 230 + t * (4 + i)) % 1150) - 60, cy = 44 + (i % 3) * 38;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // mountains + pine shore
  ctx.fillStyle = 'rgba(38,84,104,0.55)';
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (const [x, y] of [[120, 150], [300, 205], [470, 128], [650, 198], [830, 142], [PANEL_X, 205]]) ctx.lineTo(x, y);
  ctx.lineTo(PANEL_X, SURFACE); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,66,66,0.85)';
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (const [x, y] of [[180, 208], [420, 232], [700, 214], [PANEL_X, 234]]) ctx.lineTo(x, y);
  ctx.lineTo(PANEL_X, SURFACE); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = 16 + i * 39, base = SURFACE - 4 - (i % 4) * 5, hgt = 34 + (i * 29) % 42;
    ctx.fillStyle = '#17453f';
    ctx.beginPath(); ctx.moveTo(x, base - hgt); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, base - hgt * 0.72); ctx.lineTo(x - 14, base - hgt * 0.28); ctx.lineTo(x + 14, base - hgt * 0.28); ctx.closePath(); ctx.fill();
  }
  // god rays + bubbles underwater
  ctx.save(); ctx.beginPath(); ctx.rect(0, SURFACE, PANEL_X, H - SURFACE); ctx.clip();
  ctx.fillStyle = 'rgba(255,244,190,0.10)';
  for (let i = 0; i < 6; i++) {
    const x = 330 + i * 115 + Math.sin(t * 0.5 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x, SURFACE); ctx.lineTo(x + 46, SURFACE);
    ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 42; i++) {
    const bx = 300 + (i * 67) % 690, by = H - ((i * 89 + t * (16 + i % 5 * 6)) % 430);
    ctx.beginPath(); ctx.arc(bx, by, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
  drawDecor(ctx, state, t);
  ctx.restore();
  // surface shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= PANEL_X; x += 16) ctx.lineTo(x, SURFACE + Math.sin(x * 0.045 + t * 2.4) * 2.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,160,0.55)'; ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const x = 690 + (i % 3) * 52 + Math.sin(t * 2 + i * 2) * 8, y = SURFACE + 14 + i * 17;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 - i * 2, y); ctx.stroke();
  }
  drawDockAngler(ctx, state, t);
}
function drawDecor(ctx, state, t) {
  // lake bed
  ctx.fillStyle = 'rgba(6,42,52,0.9)';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= PANEL_X; x += 40) ctx.lineTo(x, 676 + Math.sin(x * 0.012) * 18);
  ctx.lineTo(PANEL_X, H); ctx.closePath(); ctx.fill();
  // rocks
  for (const [x, y, r] of [[360, 672, 46], [560, 688, 34], [880, 674, 54], [700, 694, 28]]) {
    ctx.fillStyle = '#2c5a63';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, Math.PI, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.42, r * 0.18, -0.4, 0, 7); ctx.fill();
  }
  if (state.spot.id === 'arch') {
    ctx.strokeStyle = '#31565e'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(660, 690, 150, Math.PI, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,200,170,0.5)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(660, 690, 166, Math.PI * 1.08, Math.PI * 1.75); ctx.stroke();
  }
  if (state.spot.id === 'deep') {
    ctx.fillStyle = 'rgba(3,26,38,0.65)';
    ctx.beginPath(); ctx.moveTo(700, 640); ctx.lineTo(PANEL_X, 600); ctx.lineTo(PANEL_X, H); ctx.lineTo(760, H); ctx.closePath(); ctx.fill();
  }
  // reeds / plants
  for (let i = 0; i < 30; i++) {
    const x = 286 + i * 24 + (i % 3) * 6, tall = 70 + (i * 41) % 120;
    const sway = Math.sin(t * 1.3 + i) * 9;
    ctx.strokeStyle = i % 4 ? 'rgba(46,160,120,0.85)' : 'rgba(110,205,150,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 692);
    ctx.quadraticCurveTo(x + sway * 0.4, 692 - tall * 0.6, x + sway, 692 - tall); ctx.stroke();
    if (i % 5 === 0) { ctx.fillStyle = '#ff9db0'; ctx.beginPath(); ctx.arc(x + sway, 692 - tall, 6, 0, 7); ctx.fill(); }
  }
}
export function rodTip(state, t) {
  const bend = state.phase === 'fight' && state.fight ? state.fight.tension / 100 : state.phase === 'charge' ? state.power / 220 : 0.12;
  return { x: 318 + bend * 46, y: 118 + bend * 58 + Math.sin(t * 1.6) * 2 };
}
function drawDockAngler(ctx, state, t) {
  // dock
  ctx.fillStyle = '#8a5a33';
  for (let i = 0; i < 6; i++) ctx.fillRect(28 + i * 44, 244, 40, 14);
  ctx.fillStyle = '#65401f';
  ctx.fillRect(52, 258, 16, 120); ctx.fillRect(232, 258, 16, 132);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(28, 244, 264, 4);
  // bucket + tackle box
  ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.moveTo(66, 214); ctx.lineTo(104, 214); ctx.lineTo(98, 246); ctx.lineTo(72, 246); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e7d6b'; ctx.fillRect(112, 222, 52, 24);
  ctx.fillStyle = '#ffc53d'; ctx.fillRect(112, 222, 52, 6);
  // angler
  const ax = 196, ay = 244, reel = state.phase === 'fight' ? Math.sin(t * 10) * 4 : 0;
  ctx.strokeStyle = '#2c4a63'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax - 14, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 62); ctx.lineTo(ax + 22, ay - 4); ctx.stroke();
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(ax - 28, ay - 10, 26, 10); ctx.fillRect(ax + 12, ay - 10, 28, 10);
  ctx.fillStyle = '#e8a13a'; // vest
  ctx.beginPath(); ctx.roundRect(ax - 21, ay - 112, 46, 56, 12); ctx.fill();
  ctx.fillStyle = '#c97b24'; ctx.fillRect(ax - 21, ay - 84, 46, 8);
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(ax - 6, ay - 112, 12, 56);
  ctx.strokeStyle = '#d99a68'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 102); ctx.lineTo(ax + 52, ay - 82 + reel); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 92); ctx.lineTo(ax + 44, ay - 66 - reel); ctx.stroke();
  ctx.fillStyle = '#eebd8f'; ctx.beginPath(); ctx.arc(ax + 2, ay - 130, 19, 0, 7); ctx.fill();
  ctx.fillStyle = '#31556e'; // hat
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 144, 31, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(ax - 17, ay - 166, 38, 24, 8); ctx.fill();
  ctx.fillStyle = '#ffc53d'; ctx.fillRect(ax - 17, ay - 148, 38, 6);
  ctx.fillStyle = '#17303a'; ctx.beginPath(); ctx.arc(ax + 12, ay - 130, 2.6, 0, 7); ctx.fill();
  // rod (bent by tension)
  const tip = rodTip(state, t);
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(ax + 40, ay - 74);
  ctx.quadraticCurveTo(292, 128, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax + 40, ay - 74);
  ctx.quadraticCurveTo(292, 124, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(ax + 48, ay - 66, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(ax + 48, ay - 66, 5, 0, 7); ctx.fill();
}
