// Keyboard + mouse wiring; actions delegate to main's handlers.
export function bindInput(canvas, state, act) {
  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  };
  canvas.addEventListener('mousemove', e => { state.aimX = pos(e).x; });
  canvas.addEventListener('mousedown', e => {
    const p = pos(e);
    const b = state.buttons.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) { act.button(b); return; }
    act.press();
  });
  window.addEventListener('mouseup', () => act.release());
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); act.press(); }
    else if (e.key >= '1' && e.key <= '3') act.spot(Number(e.key) - 1);
    else if (e.key === 'b' || e.key === 'B' || e.key === 'Tab') { e.preventDefault(); act.shop(); }
    else if (e.key === 'h' || e.key === 'H') state.helpOpen = !state.helpOpen;
    else if (e.key === 'm' || e.key === 'M') state.muted = !state.muted;
    else if (e.key === 'p' || e.key === 'P') state.paused = !state.paused;
    else if (e.key === 'Escape') { state.shopOpen = false; state.helpOpen = false; }
    else if (e.key === 'Enter') act.press();
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space') act.release(); });
}
