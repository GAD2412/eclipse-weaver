// Campaign progress in the side column: every district, the one you are in, and your best rank.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, drawPanel } from './theme.js';
import { CAMPAIGN } from '../missions/campaign.js';

const RANK_COLOR = { GHOST: '#3ee0d0', SHADOW: '#9fb4ff', INFILTRATOR: '#ffd77a', SURVIVOR: '#ff9b3d' };

export function drawCampaignPanel(ctx, y, currentIndex, save, maxBottom) {
  const rowH = 18;
  const h = Math.min(maxBottom - y, 28 + CAMPAIGN.length * rowH);
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, `CAMPAIGN · ${currentIndex + 1}/${CAMPAIGN.length}`);
  ctx.save();
  ctx.textBaseline = 'middle';
  CAMPAIGN.forEach((l, i) => {
    const ry = y + 36 + i * rowH;
    if (ry > y + h - 6) return;
    const best = save.best[l.id];
    const current = i === currentIndex;
    ctx.font = current ? FONT.uiBold : FONT.uiSmall;
    ctx.fillStyle = current ? COLORS.amber : i < save.unlocked ? COLORS.text : COLORS.textDim;
    ctx.fillText(`${current ? '▸' : best ? '✓' : ' '} ${i + 1}. ${l.name}`, PANEL_X + 10, ry);
    if (best) {
      ctx.textAlign = 'right';
      ctx.font = FONT.label;
      ctx.fillStyle = RANK_COLOR[best.rank] ?? COLORS.text;
      ctx.fillText(best.rank, PANEL_X + PANEL_W - 10, ry);
      ctx.textAlign = 'left';
    }
  });
  ctx.restore();
  return y + h;
}

export { RANK_COLOR };
