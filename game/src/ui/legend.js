// Field notes: what the marks on this map mean, so a glance tells you what is safe. Only the things
// this mission has are listed.
import { PANEL_X, PANEL_W } from '../render/layout.js';
import { COLORS, FONT, drawPanel } from './theme.js';

const has = (m, ch) => m.level.map.some((row) => row.includes(ch));
const ROWS = [
  { icon: 'cone', text: 'Guard sight · shade slows it' },
  { icon: 'dash', text: 'Sentinel · sees only lit ground', when: (m) => m.guards.some((g) => g.kind === 'sentinel') },
  { icon: 'screen', text: 'Sun-screen · E turns its shadow', when: (m) => m.screens.length > 0 },
  { icon: 'beam', text: 'Mirror beam · lights up, dazzles', when: (m) => m.mirrors.length > 0 },
  { icon: 'weave', text: 'Weave · Q, release: step into shade' },
  { icon: 'shade', text: 'Weave from light · leave a double' },
  { icon: 'ring', text: 'Sound · who it reaches, hears' },
  { icon: 'curtain', text: 'Alcove · E to hide', when: (m) => has(m, 'H') },
  { icon: 'core', text: 'Sun-core · lights you up · C wraps it', when: (m) => m.objectives.cores.length > 0 },
];

export function drawLegend(ctx, y, m) {
  const rows = ROWS.filter((r) => !r.when || r.when(m));
  const h = 28 + rows.length * 19;
  drawPanel(ctx, PANEL_X, y, PANEL_W, h, 'FIELD NOTES');
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = FONT.uiSmall;
  rows.forEach((r, i) => {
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
  } else if (icon === 'beam') {
    ctx.strokeStyle = 'rgba(255, 236, 170, 0.5)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.stroke();
    ctx.strokeStyle = '#fffbe6';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (icon === 'weave') {
    ctx.strokeStyle = COLORS.weave;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) ctx.lineTo(x - 9 + i * 1.5, y + Math.sin(i * 1.3) * 3);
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

// Q replaces the key with the consequences of this landing, assuming no more movement.
export function drawForecast(ctx, y, m, plan) {
  const f = plan.forecast;
  const x = PANEL_X + 12;
  const lured = m.guards.filter(g => f.lured.includes(g.id)).map(g => g.name);
  drawPanel(ctx, PANEL_X, y, PANEL_W, 152, 'Q   /   SHADOW FORECAST');
  ctx.save();
  ctx.fillStyle = f.seenIn === null ? COLORS.weave : COLORS.warn;
  ctx.font = FONT.title;
  ctx.fillText(f.seenIn === null ? 'Safe for 3s' : `${m.guards[f.by]?.name ?? 'Risk'} in ${f.seenIn.toFixed(1)}s`, x, y + 48, PANEL_W - 24);
  ctx.font = FONT.ui;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`Peak suspicion   ${Math.round(f.peak * 100)}%`, x, y + 70);
  ctx.fillStyle = COLORS.sun;
  ctx.fillText(plan.castsDouble ? 'Sun double · lasts 4s' : 'Dark takeoff · no double', x, y + 94);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(lured.length ? `Lures ${lured.join(' + ')}` : 'No new lure within 3s', x, y + 114, PANEL_W - 24);
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('Release Q, then stand still', x, y + 138);
  ctx.restore();
  return y + 152;
}
