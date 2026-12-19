// resolveMissionObjectives: what each chapter of the heist asks you to take (light-cores, and
// items such as a staff pass, the vault schematics or the warden's seal), optional star-relics,
// and the exit that only opens once all of it is carried. Pickups happen as you step on them.
import { TILE } from '../world/tilemap.js';

const PICKUP_RANGE = 18;
export const ITEM_LABEL = { pass: 'staff pass', schematics: 'vault schematics', seal: "warden's seal", lens: 'Sun-Lens', crown: 'Dawn Crown' };

export function createObjectives(markers, items = []) {
  return {
    items: items.map((it) => ({ x: (it.x + 0.5) * TILE, y: (it.y + 0.5) * TILE, kind: it.kind, taken: false })),
    cores: markers.cores.map((c) => ({ x: c.x, y: c.y, taken: false })),
    relics: markers.relics.map((c) => ({ x: c.x, y: c.y, taken: false })),
    exits: markers.exits.map((c) => ({ x: c.x, y: c.y })),
    extracted: false,
  };
}

export function coresLeft(obj) {
  return obj.cores.filter((c) => !c.taken).length;
}

export function relicsTaken(obj) {
  return obj.relics.filter((r) => r.taken).length;
}

export function itemsLeft(obj) {
  return obj.items.filter((it) => !it.taken).length;
}

export function exitOpen(obj) {
  return coresLeft(obj) === 0 && itemsLeft(obj) === 0;
}

/** Returns a list of what happened this step: 'core', 'item:<kind>', 'relic', 'extract', 'exitLocked'. */
export function resolveMissionObjectives(obj, player) {
  const events = [];
  for (const it of obj.items) {
    if (!it.taken && Math.hypot(it.x - player.x, it.y - player.y) < PICKUP_RANGE) {
      it.taken = true;
      events.push(`item:${it.kind}`);
    }
  }
  for (const c of obj.cores) {
    if (!c.taken && Math.hypot(c.x - player.x, c.y - player.y) < PICKUP_RANGE) {
      c.taken = true;
      events.push('core');
    }
  }
  for (const r of obj.relics) {
    if (!r.taken && Math.hypot(r.x - player.x, r.y - player.y) < PICKUP_RANGE) {
      r.taken = true;
      events.push('relic');
    }
  }
  for (const e of obj.exits) {
    if (Math.hypot(e.x - player.x, e.y - player.y) < PICKUP_RANGE) {
      if (exitOpen(obj)) {
        obj.extracted = true;
        events.push('extract');
      } else events.push('exitLocked');
    }
  }
  return events;
}

export function objectiveText(obj, level) {
  if (!exitOpen(obj)) {
    const n = coresLeft(obj);
    return obj.cores.length > 1 && n ? `${level.objective} · ${n} of ${obj.cores.length} left` : level.objective;
  }
  if (obj.cores.length > 1) return 'FINAL CORES ACQUIRED · escape carrying the sun';
  if (obj.cores.length) return 'The sun is yours: carry it to the EXIT';
  return `${ITEM_LABEL[obj.items[0]?.kind] ?? 'Prize'} in hand: reach the EXIT unseen`;
}
