// Shadow Forecast: while a weave is aimed, the world is run ahead on a copy (the weave taken, the
// weaver holding still in the landing shade) so the aim can show where each guard walks in the next
// three seconds and how long the landing stays unseen. Patrol routes are fixed, so those trails are
// sure; how a guard reacts to you is the simulation's own best guess, so the verdict is a forecast.
import { stepSimulation } from '../core/simulation.js';

const DT = 1 / 60;
export const FORECAST_SECONDS = 3;
const SAMPLE_EVERY = 10;
const STILL = { mx: 0, my: 0, sneak: true, sprint: false, wrap: false, interact: false, selectTool: null, useTool: false, aimX: 0, aimY: 0, weave: false, weaveX: 0, weaveY: 0 };

// Fork the search dice at their current position. Simulating a choice must never roll the live dice.
export function cloneWorld({ rng, shadowCache, ...world }) {
  return { ...structuredClone(world), rng: rng.copy(), shadowCache };
}

/** Run the weave to (x, y) ahead: each guard's trail, and when (if ever) and which guard would catch on. */
export function forecastWeave(m, x, y) {
  const stay = project(m, STILL);
  return { ...project(m, { ...STILL, weave: true, weaveX: x, weaveY: y }), stayPeak: stay.peak };
}

function project(m, first) {
  const c = cloneWorld(m);
  const oldImage = c.weave.double;
  const calm = c.guards.map((g) => g.suspicion);
  stepSimulation(c, first, DT);
  const image = c.weave.double !== oldImage ? c.weave.double : null;
  const trails = c.guards.map(() => []);
  let peak = 0;
  let seenIn = null;
  let by = -1;
  const steps = Math.round(FORECAST_SECONDS / DT);
  for (let i = 0; i <= steps; i++) {
    if (i) stepSimulation(c, STILL, DT);
    c.fx.length = 0;
    if (first.weave && i % SAMPLE_EVERY === 0) c.guards.forEach((g, k) => trails[k].push({ x: g.x, y: g.y, dir: g.dir }));
    for (const g of c.guards) peak = Math.max(peak, g.suspicion);
    if (seenIn === null) {
      by = c.guards.findIndex((g, k) => g.state === 'alert' || g.suspicion > Math.max(0.5, calm[k] + 0.2));
      if (by >= 0) seenIn = i * DT;
    }
    if (c.status !== 'playing' || (!first.weave && peak >= 1)) break;
  }
  if (seenIn === null && c.status === 'caught') {
    seenIn = c.time - m.time;
    by = c.guards.findIndex((g) => g.name === c.caughtBy);
  }
  // by: which guard notices first (-1 if none).
  return { trails, seenIn, by, peak, lured: image?.fooled ?? [] };
}
