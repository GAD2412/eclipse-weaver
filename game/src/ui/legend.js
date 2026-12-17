// Field notes: what every mark on the map means, so a glance tells you what is safe.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, drawPanel } from './theme.js';

const ROWS = [
  { icon: 'cone', text: 'Guard sight · shade slows it' },
  { icon: 'dash', text: 'Sentinel · sees only lit ground' },
  { icon: 'screen', text: 'Sun-screen · E turns its shadow' },
  { icon: 'shade', text: 'Shade · lit floor gives you away' },
  { icon: 'ring', text: 'Sound · who it reaches, hears' },
  { icon: 'curtain', text: 'Alcove · E to hide' },
  { icon: 'core', text: 'Light-core · opens the exit' },
];

export function drawLegend(ctx, y) {
  const h = 28 + ROWS.length * 19;
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, 'FIELD NOTES');
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = FONT.uiSmall;
  ROWS.forEach((r, i) => {
    const ry = y + 37 + i * 19;
    drawIcon(ctx, r.icon, PANEL_X + 20, ry);
    ctx.fillStyle = COLORS.text;
    ctx.fillText(r.text, PANEL_X + 38, ry);
  });
  ctx.restore();
  return y + h;
}

function drawIcon(ctx, icon, x, y) {
  ctx.save();
  if (icon === 'cone' || icon === 'dash') {
    ctx.fillStyle = 'rgba(245, 237, 213, 0.45)';
    ctx.strokeStyle = '#f5edd5';
    if (icon === 'dash') ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y - 7);
    ctx.lineTo(x + 9, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (icon === 'screen') {
    ctx.strokeStyle = '#c98a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 5);
    ctx.lineTo(x + 9, y - 5);
    ctx.stroke();
  } else if (icon === 'shade') {
    ctx.fillStyle = '#d9c49b';
    ctx.fillRect(x - 9, y - 7, 9, 14);
    ctx.fillStyle = '#4b4386';
    ctx.fillRect(x, y - 7, 9, 14);
  } else if (icon === 'ring') {
    ctx.strokeStyle = COLORS.weave;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (icon === 'curtain') {
    ctx.fillStyle = '#6d3f99';
    ctx.fillRect(x - 7, y - 7, 14, 14);
    ctx.strokeStyle = '#e0b04a';
    ctx.strokeRect(x - 7, y - 7, 14, 14);
  } else if (icon === 'core') {
    ctx.fillStyle = '#e9fffb';
    ctx.shadowColor = '#bffcf6';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
