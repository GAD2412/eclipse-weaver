// The four watches of each heist. The map, devices and goal stay; the watch changes who walks
// where and when, so the safe windows and the light you can borrow move:
// - Dusk: the watch as briefed.
// - Midnight: every round is walked the other way, and the house lamps burn lower.
// - Relief: wardens and lamplighters trade kinds, so lanterns now walk the wardens' rounds.
// - Late (expert): every round starts half a lap on, and you carry one tool fewer of each.
// Only watches the look-ahead test player finishes unseen are offered (tests/watchShifts.test.mjs).

export const SHIFTS = [
  { id: 'dusk', name: 'Dusk Watch', rule: 'the watch as briefed' },
  { id: 'midnight', name: 'Midnight Watch', rule: 'rounds walked the other way · lamps burn low' },
  { id: 'relief', name: 'Relief Watch', rule: 'wardens and lamplighters trade rounds' },
  { id: 'late', name: 'Late Watch', rule: 'rounds half a lap on · one tool fewer of each' },
];

const SWAP = { warden: 'lamplighter', lamplighter: 'warden' };

function rotate(stops, by) {
  return stops.slice(by).concat(stops.slice(0, by));
}

/** The level as walked on watch `shift` (an index into SHIFTS). Dusk returns the level itself. */
export function levelOnShift(level, shift) {
  const id = SHIFTS[shift]?.id ?? 'dusk';
  if (id === 'dusk') return level;
  const guards = level.guards.map((g) => {
    if (!g.route || g.route.length < 2) return g;
    if (id === 'midnight') return { ...g, route: g.route.slice().reverse() };
    if (id === 'relief') return SWAP[g.kind ?? 'warden'] ? { ...g, kind: SWAP[g.kind ?? 'warden'] } : g;
    return { ...g, route: rotate(g.route, Math.floor(g.route.length / 2)) };
  });
  const lights = id === 'midnight' ? level.lights.map((l) => (l.kind === 'lamp' ? { ...l, intensity: l.intensity * 0.75, radius: l.radius * 0.9 } : l)) : level.lights;
  const tools = id === 'late' ? Object.fromEntries(Object.entries(level.tools ?? {}).map(([k, n]) => [k, Math.max(0, n - 1)])) : level.tools;
  return { ...level, guards, lights, tools, shift };
}

// The watches each heist offers: those the test player finishes unseen with a plan of its own, and
// that differ from Dusk by more than a step (tests/watchShifts.test.mjs checks both). Relief Watch
// barely moves anyone in the foundry, the conservatory and on the terrace, so it is not offered there;
// the foundry's and the finale's other missing watches are ones no plan of the test player survives.
const OFFERED = {
  'lantern-gate': [0, 1, 2, 3],
  'brass-foundry': [0, 1],
  'glass-conservatory': [0, 1, 3],
  'archive-of-suns': [0, 1, 2, 3],
  'wardens-residence': [0, 1, 2, 3],
  'heliograph-terrace': [0, 1, 3],
  'hanging-gardens': [0, 1, 2, 3],
  'eclipse-observatory': [0, 1],
};

export function watchesFor(level) {
  return OFFERED[level.id] ?? [0];
}

/** Save key of a heist on a watch: Dusk keeps the mission's own id, so older saves still count. */
export function watchKey(level, shift) {
  return shift ? `${level.id}@${SHIFTS[shift].id}` : level.id;
}

export function watchCount(levels) {
  return levels.reduce((n, l) => n + watchesFor(l).length, 0);
}
