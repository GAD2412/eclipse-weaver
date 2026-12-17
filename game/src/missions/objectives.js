// resolveMissionObjectives: light-cores to lift, optional star-relics, and the exit gate that only
// opens once every core is carried. Picking things up is automatic when you step on them.
const PICKUP_RANGE = 18;

export function createObjectives(markers) {
  return {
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

export function exitOpen(obj) {
  return coresLeft(obj) === 0;
}

/** Returns a list of what happened this step: 'core', 'relic', 'extract', 'exitLocked'. */
export function resolveMissionObjectives(obj, player) {
  const events = [];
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
    return obj.cores.length === 1 ? level.objective : `${level.objective} · ${n} of ${obj.cores.length} left`;
  }
  return 'Core in hand: reach the EXIT unseen';
}
