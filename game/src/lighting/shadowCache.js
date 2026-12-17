// Caches each light's visibility polygon until the light moves or an occluder changes.
// Static sun-lamps are rebuilt only when a screen or shutter moves; sweeping beams every step.
import { computeVisibilityPolygon } from '../geometry/visibilityPolygon.js';

export function createShadowCache() {
  return { entries: new Map(), rebuilds: 0 };
}

export function lightPolygon(cache, light, occluders) {
  const key = `${occluders.version}|${light.x.toFixed(1)}|${light.y.toFixed(1)}|${light.dir.toFixed(3)}|${light.radius}`;
  const hit = cache.entries.get(light.id);
  if (hit && hit.key === key) return hit.poly;
  const poly = computeVisibilityPolygon(light.x, light.y, light.radius, occluders.all, light.dir, light.half, light.half >= Math.PI ? 48 : 24);
  cache.entries.set(light.id, { key, poly });
  cache.rebuilds++;
  return poly;
}

export function clearShadowCache(cache) {
  cache.entries.clear();
}
