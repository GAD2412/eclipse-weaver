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

const KINDS = { compass, sunMosaic, sundial, pool, zodiac, lattice, flowerbed, stair };

/** Draw a level's inlays (tile units) onto the floor layer. */
export function drawFloorInlays(ctx, level) {
  ctx.save();
  for (const inlay of level.inlays ?? []) {
    const [kind, ...args] = inlay;
    KINDS[kind](ctx, ...args.map((v) => v * T));
  }
  ctx.restore();
}
