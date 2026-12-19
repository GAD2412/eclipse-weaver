// The watch roster: every guard by name and kind, what it is doing right now, and how close its
// suspicion is to spotting you. Patrols you can learn start with knowing who is where.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, STATE_COLORS, drawPanel, drawMeter } from './theme.js';
import { STATE_LABELS } from '../ai/guardBrain.js';

export function drawWardenRoster(ctx, m, y) {
  const rowH = 30;
  const h = 28 + m.guards.length * rowH;
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, `THE WATCH · ${m.guards.length} ON DUTY`);
  ctx.save();
  ctx.textBaseline = 'middle';
  m.guards.forEach((g, i) => {
    const ry = y + 30 + i * rowH;
    const dazzled = g.dazzle > 0;
    // Watching you right now outranks the round he is still walking: the same fact as his map tag.
    const sees = !dazzled && g.seesPlayer && (g.state === 'patrol' || g.state === 'return' || g.state === 'suspicious');
    const color = dazzled ? COLORS.sun : sees ? STATE_COLORS.alert : STATE_COLORS[g.state] ?? COLORS.text;
    ctx.font = FONT.ui;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(g.name.toUpperCase(), PANEL_X + 10, ry + 7);
    ctx.font = FONT.uiSmall;
    ctx.fillStyle = COLORS.textDim;
    ctx.fillText(g.def.title, PANEL_X + 10, ry + 21);
    ctx.textAlign = 'right';
    ctx.font = FONT.label;
    ctx.fillStyle = color;
    const pct = g.suspicion > 0.01 ? ` ${Math.round(g.suspicion * 100)}%` : '';
    ctx.fillText(dazzled ? `DAZZLED · BLIND ${g.dazzle.toFixed(1)}s` : g.state === 'investigate' && g.target?.double ? 'LURED BY DOUBLE' : sees ? `SEES YOU${pct}` : STATE_LABELS[g.state] + pct, PANEL_X + PANEL_W - 10, ry + 7);
    ctx.textAlign = 'left';
    drawMeter(ctx, PANEL_X + 98, ry + 18, PANEL_W - 108, 5, g.suspicion, color);
  });
  ctx.restore();
  return y + h;
}
