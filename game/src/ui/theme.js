// Orrery City's visual language: bronze frames, midnight panels, amber light, turquoise weave.
export const COLORS = {
  ink: '#16132b',
  panel: 'rgba(22, 19, 43, 0.92)',
  panelEdge: '#b88a3e',
  panelEdgeDim: '#6d5330',
  text: '#f3e6c8',
  textDim: '#bfae8a',
  amber: '#ffbf4d',
  sun: '#ffd77a',
  weave: '#3ee0d0',
  weaveDeep: '#1b9c93',
  alarm: '#ff4a4a',
  warn: '#ff9b3d',
  calm: '#8fd18a',
  shade: 'rgba(24, 20, 72, 0.6)',
  shadeSolid: '#221d4f',
};

export const STATE_COLORS = {
  patrol: '#f5edd5',
  return: '#f5edd5',
  suspicious: '#ffd04a',
  investigate: '#ff9b3d',
  search: '#ff9b3d',
  alert: '#ff3b3b',
};

export const FONT = {
  ui: '600 13px "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  uiSmall: '600 11px "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  uiBold: '700 14px "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  title: '700 20px Georgia, "Times New Roman", serif',
  label: '700 11px "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  big: '700 44px Georgia, "Times New Roman", serif',
  huge: '700 72px Georgia, "Times New Roman", serif',
};

/** Bronze-framed midnight panel with an optional title tab. */
export function drawPanel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.font = FONT.label;
    ctx.fillStyle = COLORS.amber;
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 10, y + 7);
    ctx.strokeStyle = COLORS.panelEdgeDim;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 22);
    ctx.lineTo(x + w - 8, y + 22);
    ctx.stroke();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Horizontal meter bar with fill 0..1. */
export function drawMeter(ctx, x, y, w, h, value, color, back = 'rgba(255,255,255,0.12)') {
  ctx.fillStyle = back;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (value > 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, value)), h, h / 2);
    ctx.fill();
  }
}
