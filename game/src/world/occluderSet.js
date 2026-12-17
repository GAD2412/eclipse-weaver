// Every segment that blocks light and sight right now: static wall edges plus the bronze
// sun-screens and closed shutters. `version` bumps whenever a device moves, so caches know to rebuild.
import { sunScreenSegment } from './devices/sunScreen.js';
import { shutterSegment } from './devices/shutter.js';
import { gateSegment } from './devices/gate.js';

export function createOccluderSet(wallSegments) {
  return { walls: wallSegments, dynamic: [], all: wallSegments.slice(), version: 0 };
}

/** Rebuild the dynamic part from the devices; call after any device update that returned true. */
export function updateDynamicOccluders(set, screens, shutters, gates = []) {
  const dyn = [];
  for (const s of screens) dyn.push(sunScreenSegment(s));
  for (const s of shutters) {
    const seg = shutterSegment(s);
    if (seg) dyn.push(seg);
  }
  for (const g of gates) {
    const seg = gateSegment(g);
    if (seg) dyn.push(seg);
  }
  set.dynamic = dyn;
  set.all = set.walls.concat(dyn);
  set.version++;
}
