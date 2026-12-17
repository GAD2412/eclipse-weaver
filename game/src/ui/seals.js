// The three mastery seals as small brass medallions: lit when earned, hollow when not.
import { COLORS, FONT } from './theme.js';
import { SEALS, SEAL_LABEL } from '../missions/scoring.js';

const TINT = { unseen: COLORS.weave, relics: COLORS.sun, swift: '#f0f0f0' };

/** Draw the seals in a row from (x, y), the medallions' centre line; `center` centres the row on x. */
export function drawSeals(ctx, earned, x, y, { size = 9, labels = false, gap = 26, center = false } = {}) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = FONT.label;
  if (center) {
    const text = labels ? SEALS.reduce((w, k) => w + 6 + ctx.measureText(SEAL_LABEL[k]).width, 0) : 0;
    x -= (SEALS.length * size * 2 + text + (SEALS.length - 1) * gap) / 2;
  }
  let cx = x + size;
  for (const k of SEALS) {
    const on = earned.includes(k);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? size * 0.62 : size;
      ctx.lineTo(cx + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = on ? TINT[k] : 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = on ? 'rgba(20, 16, 40, 0.8)' : COLORS.textDim;
    ctx.stroke();
    let w = size * 2;
    if (labels) {
      ctx.fillStyle = on ? COLORS.text : COLORS.textDim;
      ctx.fillText(SEAL_LABEL[k], cx + size + 6, y + 1);
      w += 6 + ctx.measureText(SEAL_LABEL[k]).width;
    }
    cx += w + gap;
  }
  ctx.restore();
}
