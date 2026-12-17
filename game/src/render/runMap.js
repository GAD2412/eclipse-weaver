// The results card's map: the mission drawn small, the route the weaver took, and a mark for each
// moment that mattered, with a one-line key underneath.
import { drawLevelThumbnail } from './levelThumbnail.js';

const ICONS = {
  spotted: { color: '#ff4a4a', glyph: '!', label: 'spotted' },
  caught: { color: '#ff4a4a', glyph: '×', label: 'caught' },
  nearMiss: { color: '#ffd04a', glyph: '?', label: 'near miss' },
  dazzle: { color: '#ffd77a', glyph: '✶', label: 'guard dazzled' },
  screenTurned: { color: '#ffbf4d', glyph: 'E', label: 'device worked' },
  mirrorTurned: { color: '#ffbf4d', glyph: 'E', label: 'device worked' },
  shutterMoved: { color: '#ffbf4d', glyph: 'E', label: 'device worked' },
  throw: { color: '#f5edd5', glyph: 'T', label: 'tool thrown' },
  core: { color: '#bffcf6', glyph: '◆', label: 'light-core' },
};
const WEAVE = '#3ee0d0';

function badge(ctx, x, y, icon) {
  ctx.fillStyle = '#1a1026';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = icon.color;
  ctx.beginPath();
  ctx.arc(x, y, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1026';
  ctx.fillText(icon.glyph, x, y + 1);
}

/** Draw the run of `level` recorded in `log` into the box (x, y, w, h). */
export function drawRunMap(ctx, level, log, x, y, w, h) {
  const { ox, oy, s } = drawLevelThumbnail(ctx, level, x, y, w, h);
  const P = (px, py) => [ox + px * s, oy + py * s];
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // The route: dark under-stroke so it reads over lit and shaded floor alike.
  for (const [width, color] of [[7, 'rgba(16, 10, 34, 0.85)'], [3.5, WEAVE]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [px, py] of log.path) ctx.lineTo(...P(px, py));
    ctx.stroke();
  }
  ctx.font = '800 11px "Avenir Next", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const used = new Set();
  for (const k of log.marks) {
    if (k.type === 'weave') {
      ctx.strokeStyle = WEAVE;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(...P(k.fromX, k.fromY));
      ctx.lineTo(...P(k.x, k.y));
      ctx.stroke();
      ctx.setLineDash([]);
      badge(ctx, ...P(k.x, k.y), { color: WEAVE, glyph: 'Q' });
      used.add('weave');
      continue;
    }
    badge(ctx, ...P(k.x, k.y), ICONS[k.type]);
    used.add(ICONS[k.type].label);
  }
  // Key: the route plus whichever marks this run actually has.
  const keys = [['route', WEAVE, '—'], ...(used.has('weave') ? [['weave', WEAVE, 'Q']] : [])];
  for (const icon of Object.values(ICONS)) if (used.has(icon.label) && !keys.some((k) => k[0] === icon.label)) keys.push([icon.label, icon.color, icon.glyph]);
  keys.push(['guard post', '#ff4a4a', '']);
  let kx = x;
  const ky = y + h + 18;
  for (const [label, color, glyph] of keys) {
    badge(ctx, kx + 9, ky, { color, glyph });
    ctx.fillStyle = '#d9cba8';
    ctx.textAlign = 'left';
    ctx.font = '600 13px "Avenir Next", Arial, sans-serif';
    ctx.fillText(label, kx + 23, ky + 1);
    kx += 34 + ctx.measureText(label).width;
    ctx.textAlign = 'center';
    ctx.font = '800 11px "Avenir Next", Arial, sans-serif';
  }
  ctx.restore();
}
