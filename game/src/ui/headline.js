// The headline over the top of the field: one line that says what matters right now. It shows the
// mission's own trick until something bigger happens — the hunt, or the sun in your hands — and
// a slim strip along the bottom counts what the campaign holds, read from the levels themselves.
import { FIELD_X, FIELD_Y, FIELD_W, FIELD_H } from '../render/layout.js';
import { COLORS } from './theme.js';
import { alarmSummary } from './hud.js';
import { CAMPAIGN } from '../missions/campaign.js';
import { TOOLS } from '../tools/toolbelt.js';

export function headlineFor(m) {
  if (alarmSummary(m).level === 3) return { text: 'HUNTED · BREAK THEIR SIGHT: THEY SEARCH WHERE THEY LAST SAW YOU', color: COLORS.alarm };
  if (m.sun.radius > 0 && m.sun.wrapped) return { text: 'SUN WRAPPED · DIM AND SLOW, NO WEAVE · LET GO OF C TO RUN', color: COLORS.weave };
  if (m.sun.radius > 0) return { text: 'YOU STOLE THE SUN · NOW EVERY GUARD CAN SEE IT · HOLD C TO WRAP IT', color: COLORS.sun };
  return { text: m.level.hook, color: COLORS.sun };
}

const sum = (key) => CAMPAIGN.reduce((n, l) => n + (l[key]?.length ?? 0), 0);
const kinds = new Set(CAMPAIGN.flatMap((l) => l.guards.map((g) => g.kind))).size;
export const CAMPAIGN_FACTS = [
  `${CAMPAIGN.length} HEISTS`,
  `${sum('guards')} GUARDS OF ${kinds} KINDS`,
  `${sum('screens')} SUN-SCREENS`,
  `${sum('mirrors')} MIRRORS`,
  `${sum('gates')} GATES`,
  `${Object.keys(TOOLS).length} TOOLS`,
  'EVERY HEIST PROVEN UNSEEN BY A BOT',
].join(' · ');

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
  ctx.globalAlpha = 0.92;
  banner(ctx, CAMPAIGN_FACTS, COLORS.textDim, FIELD_Y + FIELD_H - 11, 11);
  ctx.restore();
}
