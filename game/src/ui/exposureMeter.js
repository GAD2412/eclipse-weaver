// The weaver's own readout: how lit you are (the number every guard's eye multiplies by), how loud
// your footfall is on this floor, your pace, whether you are hidden, and the weave threads left.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, drawPanel, drawMeter } from './theme.js';
import { exposureLabel, LIT_THRESHOLD } from '../lighting/lightField.js';
import { surfaceAt } from '../world/tilemap.js';
import { SURFACES } from '../world/surfaces.js';
import { STEP_LOUDNESS } from '../entities/player.js';
import { isMasked } from '../perception/hearing.js';

const PACE_LABEL = { still: 'STILL', sneak: 'SNEAKING', walk: 'WALKING', sprint: 'SPRINTING' };

export function drawWeaverStatus(ctx, m, y) {
  const h = 112;
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, 'THE WEAVER');
  const p = m.player;
  ctx.save();
  ctx.textBaseline = 'middle';
  const lit = m.exposure >= LIT_THRESHOLD;
  ctx.font = FONT.label;
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('LIGHT', PANEL_X + 10, y + 36);
  ctx.fillStyle = p.hidden ? COLORS.weave : lit ? COLORS.sun : COLORS.weave;
  ctx.textAlign = 'right';
  ctx.fillText(p.hidden ? 'HIDDEN IN ALCOVE' : exposureLabel(m.exposure), PANEL_X + PANEL_W - 10, y + 36);
  ctx.textAlign = 'left';
  drawMeter(ctx, PANEL_X + 10, y + 45, PANEL_W - 20, 7, m.exposure, lit ? COLORS.sun : COLORS.weaveDeep);

  const surface = surfaceAt(m.map, p.x, p.y);
  const masked = isMasked(p.x, p.y, m.machines);
  const loud = p.pace === 'still' ? 0 : (STEP_LOUDNESS[p.pace] * SURFACES[surface].noise * (masked ? 0.3 : 1)) / 300;
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('FOOTFALL', PANEL_X + 10, y + 66);
  ctx.textAlign = 'right';
  ctx.fillStyle = masked ? COLORS.weave : loud > 0.45 ? COLORS.warn : COLORS.text;
  ctx.fillText(masked ? 'MASKED BY GEARS' : SURFACES[surface].label, PANEL_X + PANEL_W - 10, y + 66);
  ctx.textAlign = 'left';
  drawMeter(ctx, PANEL_X + 10, y + 75, PANEL_W - 20, 7, loud, loud > 0.45 ? COLORS.warn : COLORS.calm);
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('PACE', PANEL_X + 10, y + 96);
  ctx.fillStyle = p.pace === 'sprint' ? COLORS.warn : COLORS.text;
  ctx.fillText(p.hidden ? 'HOLDING BREATH' : PACE_LABEL[p.pace], PANEL_X + 46, y + 96);
  drawThreads(ctx, m.weave, PANEL_X + PANEL_W - 10, y + 96);
  ctx.restore();
  return y + h;
}

/** Weave threads as diamonds (filled = ready), right-aligned, with the re-spin progress on the next. */
function drawThreads(ctx, weave, right, y) {
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.textDim;
  const x0 = right - weave.max * 14;
  ctx.fillText('Q WEAVE', x0 - 6, y);
  for (let i = 0; i < weave.max; i++) {
    const cx = x0 + 7 + i * 14;
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.lineTo(cx + 5, y);
    ctx.lineTo(cx, y + 6);
    ctx.lineTo(cx - 5, y);
    ctx.closePath();
    ctx.strokeStyle = COLORS.weave;
    ctx.stroke();
    if (i < weave.threads) {
      ctx.fillStyle = COLORS.weave;
      ctx.fill();
    } else if (i === weave.threads && weave.spin > 0) {
      ctx.fillStyle = 'rgba(62, 224, 208, 0.35)';
      ctx.fillRect(cx - 5, y + 8, 10 * Math.min(1, weave.spin / 6), 2);
    }
  }
  ctx.textAlign = 'left';
}
