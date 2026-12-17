// The tile grid of a level: parsed from the ASCII map in each level file.
// Solid tiles block movement, light and sight; their exposed edges become occluder segments.

export const TILE = 32;

/** What each map character means. */
export const TILE_KINDS = {
  '#': { solid: true, kind: 'wall' },
  'C': { solid: true, kind: 'crate' },
  'B': { solid: true, kind: 'shelf' },
  'O': { solid: true, kind: 'urn' },
  'M': { solid: true, kind: 'machine' },
  '.': { solid: false, surface: 'stone' },
  ',': { solid: false, surface: 'carpet' },
  'g': { solid: false, surface: 'moss' },
  ':': { solid: false, surface: 'gravel' },
  '=': { solid: false, surface: 'grate' },
  't': { solid: false, surface: 'tile' },
  'H': { solid: false, surface: 'stone', hide: true },
  'X': { solid: false, surface: 'stone', exit: true },
  'P': { solid: false, surface: 'stone', start: true },
  'K': { solid: false, surface: 'stone', core: true },
  'r': { solid: false, surface: 'stone', relic: true },
};

export function parseTilemap(rows) {
  const height = rows.length;
  const width = rows[0].length;
  const cells = [];
  const markers = { start: null, cores: [], relics: [], exits: [], hides: [], machines: [] };
  for (let y = 0; y < height; y++) {
    if (rows[y].length !== width) throw new Error(`map row ${y} has ${rows[y].length} columns, expected ${width}`);
    for (let x = 0; x < width; x++) {
      const ch = rows[y][x];
      const def = TILE_KINDS[ch];
      if (!def) throw new Error(`unknown map character '${ch}' at ${x},${y}`);
      cells.push({ ch, solid: def.solid, kind: def.kind ?? 'floor', surface: def.surface ?? null, hide: !!def.hide });
      const c = { x: (x + 0.5) * TILE, y: (y + 0.5) * TILE, tx: x, ty: y };
      if (def.start) markers.start = c;
      if (def.core) markers.cores.push(c);
      if (def.relic) markers.relics.push(c);
      if (def.exit) markers.exits.push(c);
      if (def.hide) markers.hides.push(c);
      if (def.kind === 'machine') markers.machines.push(c);
    }
  }
  inheritSurfaces(cells, width, height);
  return { width, height, cells, markers };
}

/** Marker tiles (P, K, r, X, H) take the surface most common among their walkable neighbours. */
function inheritSurfaces(cells, width, height) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const c = cells[y * width + x];
      if (c.solid || !'PKrXH'.includes(c.ch)) continue;
      const count = {};
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = cellAt({ cells, width, height }, x + dx, y + dy);
        if (n && !n.solid && n.surface && !'PKrXH'.includes(n.ch)) count[n.surface] = (count[n.surface] ?? 0) + 1;
      }
      const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      if (best) c.surface = best[0];
    }
  }
}

export function cellAt(map, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return null;
  return map.cells[ty * map.width + tx];
}

export function isSolidAt(map, wx, wy) {
  const c = cellAt(map, Math.floor(wx / TILE), Math.floor(wy / TILE));
  return !c || c.solid;
}

export function surfaceAt(map, wx, wy) {
  const c = cellAt(map, Math.floor(wx / TILE), Math.floor(wy / TILE));
  return c?.surface ?? 'stone';
}

/** Exposed edges of solid tiles, merged into long runs: the static occluders. */
export function buildWallSegments(map) {
  const segs = [];
  const solid = (x, y) => {
    const c = cellAt(map, x, y);
    return !c || c.solid;
  };
  // Horizontal edges: between row y-1 and y.
  for (let y = 0; y <= map.height; y++) {
    let runStart = -1;
    for (let x = 0; x <= map.width; x++) {
      const edge = x < map.width && solid(x, y - 1) !== solid(x, y) && y > 0 && y < map.height;
      if (edge && runStart < 0) runStart = x;
      if (!edge && runStart >= 0) {
        segs.push({ ax: runStart * TILE, ay: y * TILE, bx: x * TILE, by: y * TILE, kind: 'wall' });
        runStart = -1;
      }
    }
  }
  // Vertical edges: between column x-1 and x.
  for (let x = 0; x <= map.width; x++) {
    let runStart = -1;
    for (let y = 0; y <= map.height; y++) {
      const edge = y < map.height && solid(x - 1, y) !== solid(x, y) && x > 0 && x < map.width;
      if (edge && runStart < 0) runStart = y;
      if (!edge && runStart >= 0) {
        segs.push({ ax: x * TILE, ay: runStart * TILE, bx: x * TILE, by: y * TILE, kind: 'wall' });
        runStart = -1;
      }
    }
  }
  const w = map.width * TILE;
  const h = map.height * TILE;
  segs.push({ ax: 0, ay: 0, bx: w, by: 0, kind: 'bound' }, { ax: w, ay: 0, bx: w, by: h, kind: 'bound' });
  segs.push({ ax: w, ay: h, bx: 0, by: h, kind: 'bound' }, { ax: 0, ay: h, bx: 0, by: 0, kind: 'bound' });
  return segs;
}
