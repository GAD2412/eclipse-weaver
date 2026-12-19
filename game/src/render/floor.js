// Paints the floor as laid rooms, not a grid: each surface is filled as one region and given a
// pattern in level coordinates (marble slabs, flagstones, woven carpet, glazed mosaic, lawn, gravel,
// brass grating), so a pattern runs across tile seams the way a real floor does. The surface still
// says how loud a step is: sandstone, hushed crimson carpet, soft moss, loud gravel, loud brass
// grates and glazed tile each keep their own colour, and each district lays its stone its own way.
import { TILE, cellAt } from '../world/tilemap.js';
import { SURFACES } from '../world/surfaces.js';

export function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// How each district lays its stone: slab size in pixels, whether rows are offset (running bond),
// the slab colours, the grout and the veining.
const STONE = {
  gardens: { w: 64, h: 64, bond: false, base: '#fff4cc', alt: '#ffe5be', grout: '#daab85', inlay: '#af654d' },
  sandstone: { w: 64, h: 64, bond: false, base: '#e6d6b8', alt: '#dccaa6', grout: 'rgba(120, 92, 60, 0.55)', vein: 'rgba(150, 128, 110, 0.35)', inlay: '#c99a3e' },
  foundry: { w: 64, h: 32, bond: true, base: '#cdb48e', alt: '#bfa47e', grout: 'rgba(70, 48, 34, 0.7)', soot: true },
  glass: { w: 48, h: 48, bond: false, base: '#e2d7b8', alt: '#d6c9a6', grout: 'rgba(92, 120, 84, 0.6)' },
  archive: { w: 64, h: 32, bond: true, base: '#d4c29e', alt: '#c8b48e', grout: 'rgba(70, 60, 90, 0.55)', vein: 'rgba(90, 90, 140, 0.25)' },
  residence: { w: 48, h: 32, bond: true, base: '#d3bf98', alt: '#c4ae86', grout: 'rgba(80, 50, 50, 0.6)' },
  terrace: { w: 64, h: 64, bond: false, base: '#f0e6d2', alt: '#e6d9c0', grout: 'rgba(170, 120, 50, 0.7)', vein: 'rgba(190, 150, 90, 0.4)', inlay: '#d9a441' },
  observatory: { w: 64, h: 64, bond: false, base: '#d2c6aa', alt: '#c6b898', grout: 'rgba(60, 50, 110, 0.6)', stars: true },
};

export function drawFloor(ctx, map, palette = 'sandstone') {
  const regions = {};
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const c = cellAt(map, tx, ty);
      if (c.kind === 'wall') continue;
      // A prop stands on the floor of the room round it.
      const s = c.solid ? propFloor(map, tx, ty) : c.surface ?? 'stone';
      (regions[s] ??= new Path2D()).rect(tx * TILE, ty * TILE, TILE, TILE);
    }
  }
  const W = map.width * TILE;
  const H = map.height * TILE;
  for (const [surface, path] of Object.entries(regions)) {
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = (SURFACES[surface] ?? SURFACES.stone).base;
    ctx.fillRect(0, 0, W, H);
    PATTERNS[surface]?.(ctx, W, H, STONE[palette] ?? STONE.sandstone, map);
    ctx.restore();
  }
  drawSeams(ctx, map);
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) if (cellAt(map, tx, ty).hide) drawAlcoveCurtain(ctx, tx * TILE, ty * TILE);
  }
}

function propFloor(map, tx, ty) {
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const n = cellAt(map, tx + dx, ty + dy);
    if (n && !n.solid) return n.surface ?? 'stone';
  }
  return 'stone';
}

const PATTERNS = {
  stone(ctx, W, H, p) {
    for (let row = 0, y = 0; y < H; row++, y += p.h) {
      const off = p.bond && row % 2 ? p.w / 2 : 0;
      for (let x = -off; x < W; x += p.w) {
        const r = hash2(Math.round(x / 8) + 101, row);
        ctx.fillStyle = r > 0.5 ? p.base : p.alt;
        ctx.fillRect(x, y, p.w, p.h);
        if (p.vein && r > 0.55) {
          ctx.strokeStyle = p.vein;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + 4, y + p.h * r);
          ctx.bezierCurveTo(x + p.w * 0.3, y + p.h * (1 - r), x + p.w * 0.6, y + p.h * r * 0.8, x + p.w - 3, y + p.h * (0.9 - r * 0.6));
          ctx.stroke();
        }
        if (p.soot && r < 0.25) {
          ctx.fillStyle = 'rgba(40, 26, 20, 0.16)';
          ctx.beginPath();
          ctx.ellipse(x + p.w * 0.5, y + p.h * 0.5, p.w * 0.35, p.h * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (p.stars && r > 0.8) {
          ctx.fillStyle = 'rgba(80, 60, 160, 0.45)';
          star(ctx, x + p.w / 2, y + p.h / 2, 5);
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(x + 2, y + 2, p.w - 4, 2);
      }
      ctx.strokeStyle = p.grout;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      for (let x = -off; x < W; x += p.w) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + p.h);
      }
      ctx.stroke();
    }
    if (p.inlay) {
      // A small brass rosette where four slabs meet, every other crossing.
      ctx.fillStyle = p.inlay;
      for (let y = 0; y <= H; y += p.h * 2) for (let x = 0; x <= W; x += p.w * 2) diamond(ctx, x, y, 5);
    }
  },
  carpet(ctx, W, H, p, map) {
    // A woven field: a darker diamond lattice with a gold medallion every two tiles.
    ctx.strokeStyle = 'rgba(70, 10, 30, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let d = -H; d < W + H; d += 32) {
      ctx.moveTo(d, 0);
      ctx.lineTo(d + H, H);
      ctx.moveTo(d, H);
      ctx.lineTo(d + H, 0);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(240, 190, 90, 0.55)';
    for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) diamond(ctx, x + 32, y + 32, 5);
    // Gold border along the carpet's own edge.
    edgeLines(ctx, map, (c) => c.surface === 'carpet', 5, '#e8b850', 3);
    edgeLines(ctx, map, (c) => c.surface === 'carpet', 10, 'rgba(232, 184, 80, 0.55)', 1.5);
  },
  tile(ctx, W, H) {
    // Glazed mosaic: small diamonds in two glazes on white grout.
    for (let y = 0; y < H; y += 16) {
      for (let x = 0; x < W; x += 16) {
        ctx.fillStyle = hash2(x / 16, y / 16) > 0.82 ? '#6fb8bc' : (x / 16 + y / 16) % 2 ? '#a8d8d4' : '#97cbc9';
        diamond(ctx, x + 8, y + 8, 7.4);
      }
    }
  },
  moss(ctx, W, H) {
    for (let y = 0; y < H; y += 12) {
      for (let x = 0; x < W; x += 12) {
        const r = hash2(x + 7, y + 3);
        if (r > 0.6) {
          ctx.fillStyle = 'rgba(70, 110, 50, 0.45)';
          ctx.beginPath();
          ctx.arc(x + r * 10, y + 6, 4 + r * 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (r < 0.06) {
          ctx.fillStyle = r < 0.03 ? '#f3d36b' : '#f4f0e8';
          ctx.beginPath();
          ctx.arc(x + 6, y + 6, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  },
  gravel(ctx, W, H) {
    // Raked gravel: soft rake lines and a scatter of larger stones, calm enough to read small.
    ctx.fillStyle = 'rgba(120, 108, 92, 0.22)';
    for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 2);
    for (let y = 0; y < H; y += 10) {
      for (let x = 0; x < W; x += 10) {
        const r = hash2(x + 13, y - 5);
        if (r < 0.72) continue;
        ctx.fillStyle = r > 0.9 ? '#ece4d6' : '#9d907e';
        ctx.beginPath();
        ctx.ellipse(x + 5, y + 5, 2.6, 2, r * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
  grate(ctx, W, H) {
    ctx.fillStyle = '#5e4318';
    for (let y = 0; y < H; y += 8) ctx.fillRect(0, y + 3, W, 3);
    ctx.fillStyle = '#8f6a2b';
    for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 3, H);
  },
};

/** A darker seam where two kinds of floor meet: a threshold, not a grid line. */
function drawSeams(ctx, map) {
  ctx.fillStyle = 'rgba(40, 26, 30, 0.45)';
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const c = cellAt(map, tx, ty);
      if (c.solid) continue;
      const r = cellAt(map, tx + 1, ty);
      const d = cellAt(map, tx, ty + 1);
      if (r && !r.solid && r.surface !== c.surface) ctx.fillRect((tx + 1) * TILE - 1.5, ty * TILE, 3, TILE);
      if (d && !d.solid && d.surface !== c.surface) ctx.fillRect(tx * TILE, (ty + 1) * TILE - 1.5, TILE, 3);
    }
  }
}

/** Lines `inset` pixels inside the edge of the region `inside` picks out. */
function edgeLines(ctx, map, inside, inset, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const c = cellAt(map, tx, ty);
      if (!inside(c)) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      const out = (dx, dy) => { const n = cellAt(map, tx + dx, ty + dy); return !n || !inside(n); };
      if (out(0, -1)) { ctx.moveTo(x, y + inset); ctx.lineTo(x + TILE, y + inset); }
      if (out(0, 1)) { ctx.moveTo(x, y + TILE - inset); ctx.lineTo(x + TILE, y + TILE - inset); }
      if (out(-1, 0)) { ctx.moveTo(x + inset, y); ctx.lineTo(x + inset, y + TILE); }
      if (out(1, 0)) { ctx.moveTo(x + TILE - inset, y); ctx.lineTo(x + TILE - inset, y + TILE); }
    }
  }
  ctx.stroke();
}

function diamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 ? r * 0.4 : r;
    ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  ctx.closePath();
  ctx.fill();
}

function drawAlcoveCurtain(ctx, x, y) {
  ctx.fillStyle = '#4a2a6b';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = '#6d3f99';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 7, y + 3, 4, TILE - 6);
  ctx.strokeStyle = '#e0b04a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
}
