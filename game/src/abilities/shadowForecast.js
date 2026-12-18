// Shadow Forecast: while a weave is aimed, the world is run ahead on a copy (the weave taken, the
// weaver holding still in the landing shade) so the aim can show where each guard walks in the next
// three seconds and how long the landing stays unseen. Patrol routes are fixed, so those trails are
// sure; how a guard reacts to you is the simulation's own best guess, so the verdict is a forecast.
import { stepSimulation } from '../core/simulation.js';
import { createRng } from '../core/rng.js';

const DT = 1 / 60;
export const FORECAST_SECONDS = 3;
const SAMPLE_EVERY = 10;
const STILL = { mx: 0, my: 0, sneak: true, sprint: false, wrap: false, interact: false, selectTool: null, useTool: false, aimX: 0, aimY: 0, weave: false, weaveX: 0, weaveY: 0 };

/** A copy of the mission to run ahead; the shadow cache is shared, the dice are reseeded. */
export function cloneWorld(m) {
  const { rng, shadowCache } = m;
  m.rng = null;
  m.shadowCache = null;
  const c = structuredClone(m);
  Object.assign(m, { rng, shadowCache });
  return Object.assign(c, { rng: createRng(Math.floor(m.time * 1000) + 17), shadowCache });
}

/** Run the weave to (x, y) ahead: each guard's trail, and when (if ever) and which guard would catch on. */
export function forecastWeave(m, x, y) {
  const c = cloneWorld(m);
  const calm = c.guards.map((g) => g.suspicion);
  stepSimulation(c, { ...STILL, weave: true, weaveX: x, weaveY: y }, DT);
  const trails = c.guards.map((g) => [{ x: g.x, y: g.y, dir: g.dir }]);
  let seenIn = null;
  let by = -1;
  const steps = Math.round(FORECAST_SECONDS / DT);
  for (let i = 1; i <= steps && c.status === 'playing'; i++) {
    stepSimulation(c, STILL, DT);
    c.fx.length = 0;
    if (i % SAMPLE_EVERY === 0) c.guards.forEach((g, k) => trails[k].push({ x: g.x, y: g.y, dir: g.dir }));
    if (seenIn === null) {
      by = c.guards.findIndex((g, k) => g.state === 'alert' || g.suspicion > Math.max(0.5, calm[k] + 0.2));
      if (by >= 0) seenIn = i * DT;
    }
  }
  if (seenIn === null && c.status === 'caught') {
    seenIn = c.time - m.time;
    by = c.guards.findIndex((g) => g.name === c.caughtBy);
  }
  // by: which guard notices first (-1 if none).
  return { trails, seenIn, by };
}
