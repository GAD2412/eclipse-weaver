// The Hanging Gardens are open to the sky. Paint the void and the carved faces below
// the walkways, then place the orchards and reflecting pools on the solid footprints.
import { hash2 } from './floor.js';
import { TILE, cellAt } from '../world/tilemap.js';

const brass = '#eda84e', gold = '#ffed9e', ink = '#241b40';
function shape(c, path, fill, stroke = null, width = 2) {
  const p = new Path2D(path);
  c.fillStyle = fill;
  c.fill(p);
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}

function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

export function drawSky(c) {
  const g = c.createLinearGradient(0, 0, 0, 704);
  ['#fe9869', '#ffd28a', '#de728a', '#7f54ad', '#402f83'].forEach((s, i) => g.addColorStop(i / 4, s));
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 704);
  for (let i = 0; i < 90; i++) {
    const x = hash2(i, 8) * 1060, y = hash2(i, 16) * 710;
    oval(c, x, y, 8 + hash2(i, 9) * 90, 1.6, '#fff4c55c');
  }
  // Distant spires and onion domes emerge through the banks of mist.
  for (const y of [118, 346, 568, 763]) {
    for (let i = 0; i < 34; i++) {
      c.save();
      c.translate(i * 32, y - hash2(i, y) * 77);
      const k = 0.32 + hash2(i, 3) * 0.98;
      c.scale(k, k);
      const wall = i % 2 ? '#4c3176' : '#875184';
      shape(c, 'M-16 142 V2 H-20 V-3 H-15 Q-22 -18 0 -32 Q22 -18 15 -3 H20 V2 H16 V142Z', wall);
      shape(c, 'M-13 -5 Q-18 -18 0 -31 Q-10 -17 -6 -5Z M-14 4 H-8 V112 H-14Z', '#fd99887a');
      c.fillStyle = wall;
      c.fillRect(-1, -53, 2, 24);
      oval(c, 0, -39, 3, 3, '#ffdd85');
      for (let j = 0; j < 3; j++) {
        oval(c, 7, 13 + j * 22, 2.5, 5, '#ffe4a8');
        oval(c, -1, 13 + j * 22, 2.5, 5, '#fea267');
      }
      c.restore();
    }
    for (let i = 0; i < 33; i++) {
      const h = hash2(i, y) * 22;
      oval(c, i * 32, y - 12, 44, h + 9, '#ffd6a8');
      oval(c, i * 32, y - 7, 44, h + 9, '#bd739f');
    }
  }
}

function arcade(c, x, y) {
  c.save();
  c.translate(x, y);
  shape(c, 'M0 0H32V34H28Q28 14 16 10Q4 14 4 34H0Z', '#705076', ink, 1);
  shape(c, 'M0 0H32V6H0Z M0 6H4V34H0Z', '#bc7764');
  c.fillStyle = gold;
  c.fillRect(0, 1, 32, 2);
  c.restore();
}

function planter(c, w, h, seed) {
  c.fillStyle = ink;
  c.beginPath();
  c.roundRect(0, 0, w, h, 9);
  c.fill();
  c.strokeStyle = brass;
  c.lineWidth = 3;
  c.stroke();
  for (let i = 10; i < w; i += 15) {
    shape(c, `M${i} ${h - 3}l-4 -5 4 -5 4 5Z`, gold);
  }
  // Layered boughs, with petals catching the light along their upper edge.
  const pink = seed < 0.55;
  const shades = pink ? ['#661948', '#b12854', '#ef476f', '#ff8f90', '#ffdac3'] : ['#082f48', '#086064', '#09897c', '#42c79c', '#adf0a5'];
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < w / 9; i++) {
      const x = 8 + i * 8, y = (h - 15) * (1 - layer / 3) + hash2(i, seed * 425 + layer) * 13 - 8;
      const r = 10 + hash2(i + 40, layer) * 7;
      oval(c, x, y - 6, r, r * 0.86, shades[0]);
      for (let j = 0; j < 10; j++) {
        const a = j * 2.4 + hash2(i, layer) * 5;
        oval(c, x + Math.sin(a) * r * 0.68, y - 10 + Math.cos(a) * r * 0.62, 6, 5, shades[j < 5 ? 1 : 2]);
      }
      oval(c, x - 3, y - 15, 8, 5, shades[3]);
      oval(c, x - 6, y - 17, 4, 2, shades[4]);
      oval(c, x + 4, y - 10, 2, 2, shades[4]);
    }
  }
  for (let i = 0; i < w / 2; i++) {
    const x = hash2(i, 9 + seed * 100) * w;
    const y = hash2(i, 52 + seed * 10) * (h - 6) - 9;
    if (i % 4 === 0) {
      for (let j = 0; j < 5; j++) oval(c, x + 4 * Math.cos(j * 1.26), y + 4 * Math.sin(j * 1.26), 3, 3, pink ? '#ffb5af' : '#faf5c2');
      oval(c, x, y, 2, 2, brass);
    } else {
      shape(c, `M${x} ${y} q-6 -4 -9 -2 q3 6 9 2 q2 -9 8 -7 q-1 6 -8 7`, shades[i % 3 + 1]);
    }
  }
}

function lotusPool(c, w, h, sun) {
  c.fillStyle = ink;
  c.fillRect(0, 0, w, h);
  c.fillStyle = brass;
  c.fillRect(2, 2, w - 4, h - 7);
  c.fillStyle = '#094261';
  c.fillRect(6, 5, w - 12, h - 14);
  c.fillStyle = '#087b90';
  c.fillRect(7, 13, w - 14, h - 23);
  for (let i = 0; i < 30; i++) {
    oval(c, 20 + hash2(i, 4) * (w - 40), 16 + hash2(i, 5) * 35, 2 + i % 9, 1, '#8ff5e388');
  }
  for (const x of [26, w - 26]) {
    oval(c, x, 37, 16, 7, '#033a51');
    oval(c, x, 34, 15, 7, '#3dae87');
    c.save();
    c.translate(x, 31);
    shape(c, 'M0 0 Q-11 -1 -12 -12 L-4 -8 L0 -19 L4 -8 L12 -12 Q10 0 0 0Z', '#ff8daf', '#ffe6b9');
    c.restore();
  }
  // A gilded astrolabe on its plinth. Its base stays inside the pool.
  c.translate(w / 2, 26);
  shape(c, 'M-36 26L-16 15H16L36 26Z', brass, ink);
  for (const [r, color] of [[34, ink], [31, gold], [29, brass], [25, ink], [20, '#443268']]) oval(c, 0, -7, r, r, color);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    oval(c, 27 * Math.cos(a), -7 + 27 * Math.sin(a), 1.8, 1.8, ink);
  }
  if (sun) {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      oval(c, 17 * Math.cos(a), -7 + 17 * Math.sin(a), 2, 2, brass);
    }
    oval(c, 0, -7, 13, 13, brass);
    oval(c, -2, -9, 10, 10, gold);
    return;
  }
  shape(c, 'M-2 -29 Q-13 0 18 -5 Q13 14 -6 10 Q-31 -3 -2 -29Z', gold);
  shape(c, 'M8 -23L11 -16L17 -13L11 -11L8 -5L6 -11L0 -13L6 -16Z', '#fffde4');
}

export function drawGardens(c, map) {
  const wall = (x, y) => cellAt(map, x, y)?.kind === 'wall';
  for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
    if (!wall(x, y) || wall(x, y - 1) || y === 0) continue;
    arcade(c, x * TILE, y * TILE);
  }
  for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
    const cell = cellAt(map, x, y);
    if (cell.kind === 'wall') continue;
    c.save();
    c.translate(x * TILE, y * TILE);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      if (wall(x + dx, y + dy)) {
        c.fillStyle = ink;
        c.fillRect(0, -3, TILE, 7);
        c.fillStyle = brass;
        c.fillRect(0, -2, TILE, 4);
        c.fillStyle = gold;
        c.fillRect(0, -1, TILE, 1.5);
      }
      c.translate(TILE, 0);
      c.rotate(Math.PI / 2);
    }
    const same = (i, j) => cellAt(map, i, j)?.kind === cell.kind;
    if (cell.solid && !same(x - 1, y) && !same(x, y - 1)) {
      let w = 1, h = 1;
      while (same(x + w, y)) w++;
      while (same(x, y + h)) h++;
      if (cell.kind === 'shelf') planter(c, w * TILE, h * TILE, hash2(x, y));
      else lotusPool(c, w * TILE, h * TILE, y < 5);
    }
    c.restore();
  }
}
