// Floor inlays: the flat set pieces that make each district's rooms read as what they are, a ballroom
// compass rose, a sundial face, a reflecting pool, a zodiac ring round the great orrery. They are
// drawn into the floor itself, under the light and shade, and never block a step or a sightline.
import { TILE } from '../world/tilemap.js';

const T = TILE;

function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

/** Marquetry compass rose: two rings and an eight-point star in light and dark wood. */
function compass(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(122, 74, 38, 0.55)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ring(ctx, x, y, r, 'rgba(255, 215, 122, 0.85)', 4);
  ring(ctx, x, y, r * 0.78, 'rgba(255, 215, 122, 0.6)', 2);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const long = i % 2 === 0;
    const tip = r * (long ? 0.92 : 0.55);
    const side = r * 0.14;
    ctx.fillStyle = long ? (i % 4 === 0 ? 'rgba(255, 228, 160, 0.9)' : 'rgba(214, 160, 92, 0.85)') : 'rgba(90, 52, 30, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * tip, y + Math.sin(a) * tip);
    ctx.lineTo(x + Math.cos(a + Math.PI / 2) * side, y + Math.sin(a + Math.PI / 2) * side);
    ctx.lineTo(x + Math.cos(a - Math.PI / 2) * side, y + Math.sin(a - Math.PI / 2) * side);
    ctx.fill();
  }
  ring(ctx, x, y, r * 0.12, 'rgba(255, 215, 122, 0.95)', 3);
}

/** A sun in brass and stone: a disc with wavy rays. */
function sunMosaic(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(240, 175, 70, 0.5)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a - 0.12) * r * 0.45, y + Math.sin(a - 0.12) * r * 0.45);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a + 0.12) * r * 0.45, y + Math.sin(a + 0.12) * r * 0.45);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 205, 95, 0.6)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ring(ctx, x, y, r * 0.42, 'rgba(255, 228, 160, 0.7)', 3);
}

/** A garden sundial face: hour marks, numerals as dots, and the gnomon's long shadow. */
function sundial(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(214, 206, 180, 0.5)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ring(ctx, x, y, r, 'rgba(120, 96, 60, 0.9)', 4);
  ctx.strokeStyle = 'rgba(80, 62, 40, 0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + (i / 11) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
    ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(40, 30, 50, 0.6)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.75, y - r * 0.45);
  ctx.stroke();
  ctx.fillStyle = 'rgba(184, 138, 62, 0.95)';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** A shallow reflecting pool in the floor: a stone rim and a sheen of sky. */
function pool(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(70, 140, 190, 0.45)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(220, 214, 196, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const yy = y + (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, yy);
    ctx.bezierCurveTo(x + w * 0.3, yy - 5, x + w * 0.6, yy + 5, x + w - 10, yy);
    ctx.stroke();
  }
}

/** The zodiac ring round the great orrery: twelve houses, a star in each. */
function zodiac(ctx, x, y, r) {
  ring(ctx, x, y, r, 'rgba(70, 110, 200, 0.75)', 16);
  ring(ctx, x, y, r - 10, 'rgba(255, 215, 122, 0.75)', 2);
  ring(ctx, x, y, r + 9, 'rgba(255, 215, 122, 0.75)', 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(255, 215, 122, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7));
    ctx.stroke();
    const b = a + Math.PI / 12;
    ctx.fillStyle = 'rgba(255, 246, 210, 0.95)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(b) * (r - 1), y + Math.sin(b) * (r - 1), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ring(ctx, x, y, r * 0.55, 'rgba(150, 190, 255, 0.35)', 2);
}

/** Glasshouse roof lattice, cast faintly on the floor. */
function lattice(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(210, 255, 230, 0.26)';
  ctx.lineWidth = 3;
  for (let d = -h; d < w + h; d += T * 1.5) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d + h, y + h);
    ctx.moveTo(x + d + h, y);
    ctx.lineTo(x + d, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

/** A flowerbed border of small blooms round a lawn. */
function flowerbed(ctx, x, y, w, h) {
  const colors = ['#ff7aa8', '#ffd24a', '#c98bff', '#ff9d5c'];
  let i = 0;
  const bloom = (px, py) => {
    ctx.fillStyle = colors[i++ % colors.length];
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let px = x + 6; px < x + w; px += 11) {
    bloom(px, y + 5);
    bloom(px, y + h - 5);
  }
  for (let py = y + 16; py < y + h - 10; py += 11) {
    bloom(x + 5, py);
    bloom(x + w - 5, py);
  }
}

/** Stair treads across a grand staircase. */
function stair(ctx, x, y, w, h) {
  ctx.strokeStyle = 'rgba(255, 215, 122, 0.4)';
  ctx.lineWidth = 2;
  for (let xx = x + 12; xx < x + w; xx += 16) {
    ctx.beginPath();
    ctx.moveTo(xx, y + 4);
    ctx.lineTo(xx, y + h - 4);
    ctx.stroke();
  }
}

/** An inlaid band of dark marble and brass round a hall, a little in from its walls. */
function border(ctx, x, y, w, h) {
  ctx.strokeStyle = 'rgba(70, 40, 60, 0.55)';
  ctx.lineWidth = 8;
  ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.strokeRect(x + 15, y + 15, w - 30, h - 30);
  ctx.fillStyle = 'rgba(217, 164, 65, 0.95)';
  for (const [cx, cy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Iron rails let into the floor for the ore carts, sleepers between. */
function rails(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(70, 40, 24, 0.6)';
  for (let xx = x + 4; xx < x + w; xx += 12) ctx.fillRect(xx, y - 10, 5, 20);
  ctx.fillStyle = '#5a5f66';
  ctx.fillRect(x, y - 8, w, 3);
  ctx.fillRect(x, y + 5, w, 3);
  ctx.fillStyle = '#b8bec6';
  ctx.fillRect(x, y - 8, w, 1);
  ctx.fillRect(x, y + 5, w, 1);
}

/** Hazard plates in front of the furnaces: black and amber chevrons. */
function hazard(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = 'rgba(30, 20, 16, 0.55)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(240, 170, 40, 0.75)';
  for (let d = -h; d < w; d += 16) {
    ctx.beginPath();
    ctx.moveTo(x + d, y + h);
    ctx.lineTo(x + d + 8, y + h);
    ctx.lineTo(x + d + 8 + h, y);
    ctx.lineTo(x + d + h, y);
    ctx.fill();
  }
  ctx.restore();
}

/** Soot and oil stains, irregular and dark. */
function stains(ctx, x, y, w, h, seed = 1) {
  for (let i = 0; i < 6; i++) {
    const a = frac(seed * 9.13 + i * 0.731);
    const b = frac(seed * 3.71 + i * 0.419);
    ctx.fillStyle = i % 2 ? 'rgba(30, 20, 18, 0.22)' : 'rgba(20, 16, 30, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x + a * w, y + b * h, 10 + a * 14, 6 + b * 8, a * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Loose manuscript leaves and an ink pool, dropped flat on the floor. */
function papers(ctx, x, y, w, h, seed = 1) {
  for (let i = 0; i < 7; i++) {
    const a = frac(seed * 5.3 + i * 0.618);
    const b = frac(seed * 2.9 + i * 0.382);
    ctx.save();
    ctx.translate(x + a * w, y + b * h);
    ctx.rotate((a - 0.5) * 1.6);
    ctx.fillStyle = '#f3e9cf';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.fillStyle = 'rgba(60, 50, 90, 0.6)';
    for (let l = -5; l < 6; l += 3) ctx.fillRect(-4, l, 8, 1.2);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(20, 24, 60, 0.6)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.6, y + h * 0.7, 6, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

/** Fallen petals and leaves. */
function petals(ctx, x, y, w, h, seed = 1) {
  const colors = ['#ff8fb4', '#ffd24a', '#7fbf5a', '#c98bff'];
  for (let i = 0; i < 18; i++) {
    const a = frac(seed * 7.7 + i * 0.618);
    const b = frac(seed * 1.3 + i * 0.414);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(x + a * w, y + b * h, 3.2, 1.8, a * 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A woven crest: the warden's sun on a shield. */
function crest(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(40, 10, 24, 0.5)';
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y - r);
  ctx.lineTo(x + r, y + r * 0.2);
  ctx.lineTo(x, y + r * 1.2);
  ctx.lineTo(x - r, y + r * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 192, 80, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 192, 80, 0.85)';
  ctx.beginPath();
  ctx.arc(x, y - r * 0.1, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

/** The city plan woven into the command room carpet: districts, walls and roads in gold thread. */
function cityMap(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(240, 220, 170, 0.22)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(240, 192, 80, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h * 0.4);
  ctx.lineTo(x + w * 0.4, y + h * 0.35);
  ctx.lineTo(x + w - 3, y + h * 0.6);
  ctx.moveTo(x + w * 0.55, y + 3);
  ctx.lineTo(x + w * 0.5, y + h - 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 192, 80, 0.85)';
  for (const [a, b] of [[0.25, 0.2], [0.75, 0.25], [0.3, 0.7], [0.72, 0.78], [0.52, 0.45]]) {
    ctx.fillRect(x + a * w - 4, y + b * h - 4, 8, 8);
  }
  ctx.strokeStyle = 'rgba(200, 40, 40, 0.8)';
  ctx.beginPath();
  ctx.arc(x + w * 0.52, y + h * 0.45, 9, 0, Math.PI * 2);
  ctx.stroke();
}

/** Constellations stitched into a star room's carpet. */
function constellations(ctx, x, y, w, h, seed = 1) {
  ctx.strokeStyle = 'rgba(255, 232, 170, 0.5)';
  ctx.fillStyle = 'rgba(255, 240, 200, 0.9)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < 3; c++) {
    const pts = [];
    for (let i = 0; i < 5; i++) pts.push([x + frac(seed * 3.1 + c * 0.37 + i * 0.211) * w, y + (c + frac(seed * 1.7 + i * 0.53)) * (h / 3)]);
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function frac(v) {
  return v - Math.floor(v);
}

const KINDS = { compass, sunMosaic, sundial, pool, zodiac, lattice, flowerbed, stair, border, rails, hazard, stains, papers, petals, crest, cityMap, constellations };

/** Draw a level's inlays (tile units) onto the floor layer. */
export function drawFloorInlays(ctx, level) {
  ctx.save();
  for (const inlay of level.inlays ?? []) {
    const [kind, ...args] = inlay;
    // Positions and sizes are in tiles; a trailing seed (where a kind takes one) is passed as it is.
    const n = KINDS[kind].length;
    KINDS[kind](ctx, ...args.map((v, i) => (i < n - 1 || args.length < n ? v * T : v)));
  }
  ctx.restore();
}
