// Campaign progress in the side column: every district, the one you are in, and one pip per watch
// it offers, lit in the colour of your best rank on that watch.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, drawPanel } from './theme.js';
import { CAMPAIGN } from '../missions/campaign.js';
import { watchesFor, watchKey, watchCount } from '../missions/watchShifts.js';

const RANK_COLOR = { GHOST: '#3ee0d0', SHADOW: '#9fb4ff', INFILTRATOR: '#ffd77a', SURVIVOR: '#ff9b3d' };

export function drawCampaignPanel(ctx, y, currentIndex, save, maxBottom, currentShift = 0) {
  const rowH = 18;
  const h = Math.min(maxBottom - y, 28 + CAMPAIGN.length * rowH);
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, `${CAMPAIGN.length} HEISTS · ${watchCount(CAMPAIGN)} WATCHES`);
  ctx.save();
  ctx.textBaseline = 'middle';
  CAMPAIGN.forEach((l, i) => {
    const ry = y + 36 + i * rowH;
    if (ry > y + h - 6) return;
    const best = save.best[l.id];
    const current = i === currentIndex;
    ctx.font = current ? FONT.uiBold : FONT.uiSmall;
    ctx.fillStyle = current ? COLORS.amber : i < save.unlocked ? COLORS.text : COLORS.textDim;
    const name = `${current ? '▸' : best ? '✓' : ' '} ${i + 1}. ${l.name}`;
    const room = PANEL_W - 24 - watchesFor(l).length * 11;
    // The chapter you are in is never cut short: its name is narrowed to fit instead.
    if (current) ctx.fillText(name, PANEL_X + 10, ry, room);
    else ctx.fillText(fitName(ctx, name, room), PANEL_X + 10, ry);
    const watches = watchesFor(l);
    watches.forEach((w, k) => {
      const px = PANEL_X + PANEL_W - 12 - (watches.length - 1 - k) * 11;
      const b = save.best[watchKey(l, w)];
      ctx.fillStyle = b ? RANK_COLOR[b.rank] ?? COLORS.text : 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(px - 4, ry - 4, 8, 8);
      if (current && w === currentShift) {
        ctx.strokeStyle = COLORS.amber;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px - 5.5, ry - 5.5, 11, 11);
      }
    });
  });
  ctx.restore();
  return y + h;
}

function fitName(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  while (text.length > 4 && ctx.measureText(`${text}…`).width > width) text = text.slice(0, -1);
  return `${text}…`;
}

export { RANK_COLOR };
