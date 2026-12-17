// Shared pieces for the menu screens: the turning orrery backdrop, bronze buttons that work with
// mouse and keyboard, and centred text.
import { VIEW_W, VIEW_H } from '../../render/layout.js';
import { COLORS, FONT, roundRect } from '../theme.js';

/** Night sky with the orrery; `withOrrery` false leaves only the sky behind busy screens. */
export function drawBackdrop(ctx, time, withOrrery = true) {
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H * 0.42, 40, VIEW_W / 2, VIEW_H * 0.42, VIEW_W * 0.7);
  g.addColorStop(0, '#3a2f6b');
  g.addColorStop(1, '#120f26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (!withOrrery) return;
  // Orrery rings with brass planets, each on its own slow orbit.
  ctx.save();
  ctx.translate(VIEW_W / 2, VIEW_H * 0.42);
  for (let i = 1; i <= 5; i++) {
    const r = 70 + i * 62;
    ctx.strokeStyle = `rgba(184, 138, 62, ${0.32 - i * 0.04})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    const a = time * (0.25 / i) + i * 1.7;
    ctx.fillStyle = i % 2 ? COLORS.amber : COLORS.weave;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.42, 5 + (i % 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The eclipsed sun at the centre.
  ctx.fillStyle = '#ffd77a';
  ctx.shadowColor = '#ffbf4d';
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1b1640';
  ctx.beginPath();
  ctx.arc(12 + Math.sin(time * 0.3) * 6, -6, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function centerText(ctx, text, y, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, y);
  ctx.restore();
}

/** Wrap text to a width; returns the lines. */
export function wrapText(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > width && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function makeButton(label, x, y, w = 260, h = 44) {
  return { label, x, y, w, h };
}

export function hitButton(b, p) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

export function drawButton(ctx, b, active, disabled = false) {
  ctx.save();
  roundRect(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fillStyle = disabled ? 'rgba(40,34,70,0.7)' : active ? 'rgba(255, 191, 77, 0.22)' : 'rgba(22, 19, 43, 0.85)';
  ctx.fill();
  ctx.strokeStyle = active && !disabled ? COLORS.amber : COLORS.panelEdgeDim;
  ctx.lineWidth = active ? 2 : 1.5;
  ctx.stroke();
  ctx.font = FONT.uiBold;
  ctx.fillStyle = disabled ? COLORS.textDim : active ? COLORS.sun : COLORS.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

/** Keyboard/mouse navigation for a vertical list of buttons. Returns the index chosen, or -1. */
export function navigateButtons(state, buttons, events, mouse) {
  for (const code of events.pressed) {
    if (code === 'ArrowDown' || code === 'KeyS') state.focus = (state.focus + 1) % buttons.length;
    if (code === 'ArrowUp' || code === 'KeyW') state.focus = (state.focus + buttons.length - 1) % buttons.length;
    if (code === 'Enter' || code === 'Space') return state.focus;
  }
  buttons.forEach((b, i) => {
    if (hitButton(b, mouse)) state.focus = i;
  });
  for (const c of events.clicks) {
    const i = buttons.findIndex((b) => hitButton(b, c));
    if (i >= 0) return i;
  }
  return -1;
}
