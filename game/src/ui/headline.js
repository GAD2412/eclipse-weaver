// The headline over the top of the field: one short line that says what matters right now. It
// shows the mission's own trick until something bigger happens: the hunt, or the sun in your hands.
import { FIELD_X, FIELD_Y, FIELD_W } from '../render/layout.js';
import { COLORS } from './theme.js';
import { alarmSummary } from './hud.js';

export function headlineFor(m) {
  if (alarmSummary(m).level === 3) return { text: 'HUNTED · BREAK SIGHT, THEY SEARCH YOUR LAST SPOT', color: COLORS.alarm };
  if (m.sun.radius > 0 && m.sun.wrapped) return { text: 'SUN WRAPPED · DIM, SLOW, NO WEAVE', color: COLORS.weave };
  if (m.sun.radius > 0) return { text: 'YOU CARRY THE SUN · ITS LIGHT GIVES YOU AWAY · C WRAPS IT', color: COLORS.sun };
  if (m.objectives.items.some(it => it.kind === 'crown' && it.taken)) {
    return { text: 'NORTH SEALED · TAKE THE SUN GATE OR THE SOUTH GRATES', color: COLORS.warn };
  }
  return { text: m.level.hook, color: COLORS.sun };
}

function banner(ctx, text, color, cy, size) {
  ctx.font = `800 ${size}px "Avenir Next", "Segoe UI", Arial, sans-serif`;
  const w = Math.min(FIELD_W - 24, ctx.measureText(text).width + 36);
  const x = FIELD_X + (FIELD_W - w) / 2;
  const h = size + 12;
  ctx.fillStyle = 'rgba(22, 16, 40, 0.9)';
  ctx.fillRect(x, cy - h / 2, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, cy - h / 2 + 1, w - 2, h - 2);
  ctx.fillStyle = color;
  ctx.fillText(text, FIELD_X + FIELD_W / 2, cy + 1, w - 24);
}

export function drawHeadline(ctx, m) {
  const h = headlineFor(m);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  banner(ctx, h.text, h.color, FIELD_Y + 16, 18);
  ctx.restore();
}
