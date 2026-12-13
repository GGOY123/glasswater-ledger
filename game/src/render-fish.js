// Species-true fish drawing, lure, line, splashes and particles.
export function drawFish(ctx, x, y, len, dir, s, t, opts = {}) {
  const wag = Math.sin(t * (opts.thrash ? 16 : 6) + (opts.phase || 0)) * (opts.thrash ? 0.35 : 0.14);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(opts.tilt || 0);
  const hgt = len * (s.pattern === 'long' || s.pattern === 'glow' ? 0.2 : 0.34);
  // tail
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -hgt * (0.9 + wag), -len * 0.66, -hgt * 1.05);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.66, hgt * 1.05);
  ctx.quadraticCurveTo(-len * 0.62, hgt * (0.9 - wag), -len * 0.42, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, s.body); grad.addColorStop(0.62, s.body); grad.addColorStop(1, s.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt * 1.25, -len * 0.28, -hgt * 0.62);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.28, hgt * 0.62);
  ctx.quadraticCurveTo(len * 0.18, hgt * 1.2, len * 0.5, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,40,50,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  // dorsal + pectoral fins
  ctx.fillStyle = s.fin;
  ctx.beginPath(); ctx.moveTo(-len * 0.05, -hgt * 0.95);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 1.7, len * 0.2, -hgt * 0.8);
  ctx.quadraticCurveTo(len * 0.05, -hgt * 0.7, -len * 0.05, -hgt * 0.95); ctx.fill();
  ctx.save(); ctx.translate(len * 0.12, hgt * 0.35); ctx.rotate(0.7 + wag);
  ctx.beginPath(); ctx.ellipse(0, hgt * 0.4, len * 0.07, hgt * 0.55, 0, 0, 7); ctx.fill(); ctx.restore();
  // patterns
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt * 1.25, -len * 0.28, -hgt * 0.62);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.28, hgt * 0.62);
  ctx.quadraticCurveTo(len * 0.18, hgt * 1.2, len * 0.5, 0);
  ctx.clip();
  if (s.pattern === 'spots') {
    ctx.fillStyle = 'rgba(90,25,5,0.55)';
    for (let i = 0; i < 16; i++) {
      const px = -len * 0.35 + (i % 6) * len * 0.13, py = -hgt * 0.6 + Math.floor(i / 6) * hgt * 0.55;
      ctx.beginPath(); ctx.arc(px, py, len * 0.028, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,90,90,0.5)';
    ctx.fillRect(-len * 0.45, -hgt * 0.16, len * 0.9, hgt * 0.3);
  } else if (s.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(20,90,95,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.3 + i * len * 0.15, -hgt * 1.2, len * 0.055, hgt * 2.4);
  } else if (s.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(160,90,10,0.55)'; ctx.lineWidth = 2;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(-len * 0.32 + i * len * 0.11 + (r % 2) * 8, -hgt * 0.55 + r * hgt * 0.38, len * 0.055, 0, Math.PI); ctx.stroke();
    }
  } else if (s.pattern === 'glow') {
    for (let i = 0; i < 9; i++) {
      const px = -len * 0.4 + i * len * 0.1;
      const g = ctx.createRadialGradient(px, hgt * 0.25, 1, px, hgt * 0.25, len * 0.07);
      g.addColorStop(0, 'rgba(160,255,230,0.95)'); g.addColorStop(1, 'rgba(160,255,230,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, hgt * 0.25, len * 0.07, 0, 7); ctx.fill();
    }
  } else if (s.pattern === 'long') {
    ctx.fillStyle = 'rgba(240,255,200,0.5)';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(-len * 0.35 + i * len * 0.1, (i % 2 ? -1 : 1) * hgt * 0.3, len * 0.025, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(10,40,50,0.4)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(len * 0.26, 0, hgt * 0.78, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.28, len * 0.045, 0, 7); ctx.fill();
  ctx.fillStyle = '#10222b'; ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.28, len * 0.024, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(10,40,50,0.6)';
  ctx.beginPath(); ctx.arc(len * 0.47, hgt * 0.08, len * 0.035, 0.4, 2.4); ctx.stroke();
  if (s.pattern === 'whiskers') {
    ctx.strokeStyle = s.belly; ctx.lineWidth = 3;
    for (const dy of [-0.12, 0.18]) {
      ctx.beginPath(); ctx.moveTo(len * 0.46, hgt * dy);
      ctx.quadraticCurveTo(len * 0.62, hgt * (dy + 0.3), len * 0.58, hgt * (dy + 0.85)); ctx.stroke();
    }
  }
  ctx.restore();
}
export function drawLine(ctx, x1, y1, x2, y2, tension = 40) {
  const sag = Math.max(2, 46 - tension * 0.5);
  ctx.strokeStyle = 'rgba(255,250,230,0.92)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,60,70,0.35)'; ctx.lineWidth = 4.5;
  ctx.globalCompositeOperation = 'destination-over';
  ctx.beginPath(); ctx.moveTo(x1, y1 + 2);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag + 2, x2, y2 + 2); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}
export function drawLure(ctx, x, y, t, lureId) {
  ctx.save(); ctx.translate(x, y);
  if (lureId === 'firefly') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
    g.addColorStop(0, 'rgba(255,240,150,0.9)'); g.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill();
  }
  ctx.fillStyle = lureId === 'spoon' ? '#d98a4a' : lureId === 'firefly' ? '#ffe66d' : '#e56b8a';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, Math.sin(t * 3) * 0.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(8, 8, 7, 0.4, 4.4); ctx.stroke();
  ctx.restore();
}
export function splash(ctx, x, y, t, scale = 1) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI - Math.PI, sp = (40 + (i * 37) % 90) * scale;
    const px = Math.cos(a) * sp * 0.7, py = Math.sin(a) * sp * 0.55 + ((i * 53) % 30);
    ctx.fillStyle = `rgba(235,250,255,${0.55 + (i % 4) * 0.1})`;
    ctx.beginPath(); ctx.arc(px, py, 2.5 + (i % 3) * 1.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (const r of [34, 58, 86]) {
    ctx.beginPath(); ctx.ellipse(0, 4, r * scale, r * 0.24 * scale, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
