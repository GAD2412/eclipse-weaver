// A* over the nav grid (8 directions, no corner cutting), then string-pulled into straight runs
// so guards walk natural lines instead of tile staircases.
import { TILE } from '../world/tilemap.js';
import { isWalkableTile, nearestWalkableTile } from './navGrid.js';

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

/** Path of world points from (sx,sy) to (gx,gy), or null when unreachable. */
export function findPath(nav, sx, sy, gx, gy) {
  const s = nearestWalkableTile(nav, sx, sy);
  const g = nearestWalkableTile(nav, gx, gy);
  if (!s || !g) return null;
  const W = nav.width;
  const start = s.ty * W + s.tx;
  const goal = g.ty * W + g.tx;
  const gScore = new Float32Array(W * nav.height).fill(Infinity);
  const came = new Int32Array(W * nav.height).fill(-1);
  const closed = new Uint8Array(W * nav.height);
  const open = [start];
  gScore[start] = 0;
  const h = (i) => {
    const dx = Math.abs((i % W) - g.tx);
    const dy = Math.abs(Math.floor(i / W) - g.ty);
    return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
  };
  const f = new Float32Array(W * nav.height).fill(Infinity);
  f[start] = h(start);
  let guard = 0;
  while (open.length && guard++ < 5000) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
    const cur = open[bi];
    open[bi] = open[open.length - 1];
    open.pop();
    if (cur === goal) return smoothPath(nav, reconstruct(came, cur, W));
    closed[cur] = 1;
    const cx = cur % W;
    const cy = Math.floor(cur / W);
    for (const [dx, dy, cost] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!isWalkableTile(nav, nx, ny)) continue;
      if (dx && dy && (!isWalkableTile(nav, cx + dx, cy) || !isWalkableTile(nav, cx, cy + dy))) continue;
      const ni = ny * W + nx;
      if (closed[ni]) continue;
      const tentative = gScore[cur] + cost;
      if (tentative < gScore[ni]) {
        if (gScore[ni] === Infinity) open.push(ni);
        came[ni] = cur;
        gScore[ni] = tentative;
        f[ni] = tentative + h(ni);
      }
    }
  }
  return null;
}

function reconstruct(came, cur, W) {
  const pts = [];
  while (cur !== -1) {
    pts.push({ x: ((cur % W) + 0.5) * TILE, y: (Math.floor(cur / W) + 0.5) * TILE });
    cur = came[cur];
  }
  return pts.reverse();
}

/** Drop waypoints that a straight walk can skip (sampled clearance check). */
export function smoothPath(nav, pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  let anchor = 0;
  for (let i = 2; i < pts.length; i++) {
    if (!clearWalk(nav, pts[anchor], pts[i])) {
      out.push(pts[i - 1]);
      anchor = i - 1;
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function clearWalk(nav, a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.ceil(d / 8);
  for (let i = 0; i <= steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps;
    const y = a.y + ((b.y - a.y) * i) / steps;
    for (const [ox, oy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
      if (!isWalkableTile(nav, Math.floor((x + ox) / TILE), Math.floor((y + oy) / TILE))) return false;
    }
  }
  return true;
}
