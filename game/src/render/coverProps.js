// Each district dresses its solid cover tile ('C') as something that belongs there: ingot stacks
// in the foundry, planters under the glass, reading desks in the archive, armchairs in the
// residence, lens stands on the terrace, armillary globes in the observatory. The footprint is the
// same full tile in every district, so it blocks sight, light and movement exactly like a crate.
import { TILE } from '../world/tilemap.js';

function base(ctx, x, y, fill, rim) {
  ctx.fillStyle = 'rgba(20, 14, 40, 0.35)';
  ctx.fillRect(x + 4, y + 6, TILE - 4, TILE - 4);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
}

function ring(ctx, cx, cy, r, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

function ingots(ctx, x, y, r) {
  base(ctx, x, y, '#5a4636', '#e0b04a');
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = (row + i + (r > 0.5 ? 1 : 0)) % 2 ? '#e0b04a' : '#c8902e';
      ctx.fillRect(x + 6 + i * 11, y + 6 + row * 7, 9, 5);
      ctx.fillStyle = 'rgba(255, 240, 190, 0.55)';
      ctx.fillRect(x + 6 + i * 11, y + 6 + row * 7, 9, 1.5);
    }
  }
}

/** A raised bed overflowing with broad leaves and blooms. */
function planter(ctx, x, y, r) {
  base(ctx, x, y, '#7a5232', '#3e2a18');
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r * 3;
    ctx.fillStyle = '#1f5a30';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 9, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? '#4f9a4a' : '#72c860';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 7, 3, a, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [dx, dy, c] of [[-6, -4, '#ff7aa8'], [5, -6, '#ffd24a'], [6, 5, '#c98bff'], [-5, 6, '#ff9d5c'], [0, 0, '#fff3c4']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function readingDesk(ctx, x, y, r) {
  base(ctx, x, y, '#7a5230', '#e0b04a');
  ctx.fillStyle = '#efe2c0';
  ctx.fillRect(x + 6, y + 9, 9, 12);
  ctx.fillRect(x + 16, y + 9, 9, 12);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 12 + i * 3);
    ctx.lineTo(x + 13, y + 12 + i * 3);
    ctx.moveTo(x + 18, y + 12 + i * 3);
    ctx.lineTo(x + 23, y + 12 + i * 3);
    ctx.stroke();
  }
  ring(ctx, x + (r > 0.5 ? 25 : 8), y + 25, 3.5, '#d9a441', 1.5);
}

function armchair(ctx, x, y, r) {
  base(ctx, x, y, '#6e3f2c', '#e0b04a');
  ctx.fillStyle = r > 0.5 ? '#d04a62' : '#bf3f57';
  ctx.fillRect(x + 5, y + 5, TILE - 10, 7);
  ctx.fillRect(x + 5, y + 5, 6, TILE - 10);
  ctx.fillRect(x + TILE - 11, y + 5, 6, TILE - 10);
  ctx.fillStyle = '#f07a8a';
  ctx.fillRect(x + 11, y + 12, TILE - 22, TILE - 17);
  ctx.fillStyle = '#e0b04a';
  ctx.fillRect(x + 15, y + 7, 2, 2);
}

function lensStand(ctx, x, y) {
  base(ctx, x, y, '#6a6a7e', '#e0b04a');
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(160, 220, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ring(ctx, cx, cy, 7, '#e0b04a', 2.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(cx - 3, cy - 4, 2, 2);
}

function armillary(ctx, x, y, r) {
  base(ctx, x, y, '#4a4272', '#e0b04a');
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  ring(ctx, cx, cy, 10, '#f2d36b', 3);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(r * Math.PI);
  ctx.strokeStyle = '#f2d36b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#3ee0d0';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

/** Cover art by level palette; districts not listed keep the plain crate. */
export const COVER_ART = {
  foundry: ingots,
  glass: planter,
  archive: readingDesk,
  residence: armchair,
  terrace: lensStand,
  observatory: armillary,
};
