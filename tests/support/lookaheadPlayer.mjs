// A test player for whole missions. It drives the real simulation with ordinary inputs (move keys
// and sneak), following an A* path through optional waypoints to each light-core and then the exit.
// Every few frames it clones the world and tries ~2 s of three choices (advance, hold still,
// retreat to the last safe waypoint) and takes the safest one that still makes progress. It sees
// the future, which a person cannot, so it proves a mission can be done unseen, not that it is easy.
// A waypoint may carry an action done on arrival: [x, y, 'E'] works the device there,
// [x, y, 'Q', tx, ty] weaves toward tile (tx, ty), [x, y, 'W', seconds] waits there (core wrapped), [x, y, 'T', tx, ty, tool] throws a tool at tile (tx, ty).
import { createMissionState, stepSimulation } from '../../game/src/core/simulation.js';
import { cloneWorld } from '../../game/src/abilities/shadowForecast.js';
import { findPath } from '../../game/src/navigation/astar.js';
import { TILE } from '../../game/src/world/tilemap.js';
import { updateNavForScreens } from '../../game/src/navigation/navGrid.js';

const DT = 1 / 60;
const DECIDE_EVERY = 8;
const HORIZON = 110;


const cloneMission = cloneWorld;

function steer(m, p) {
  const dx = p.x - m.player.x;
  const dy = p.y - m.player.y;
  return { mx: Math.abs(dx) > 2 ? Math.sign(dx) : 0, my: Math.abs(dy) > 2 ? Math.sign(dy) : 0, sneak: true, sprint: false };
}

const HOLD = { mx: 0, my: 0, sneak: true, sprint: false };

// The weaver walks up to a gate it holds the pass for (the gate opens as it nears), so it plans
// as if those gates were open; every other shut gate is a wall to it, as to the guards.
function walkerNav(m) {
  if (!m.passes || !m.gates.some((g) => g.opens === 'pass' && g.open < 1)) return m.nav;
  const nav = { ...m.nav, blocked: m.nav.blocked.slice() };
  updateNavForScreens(nav, m.screens, m.gates.filter((g) => g.opens !== 'pass'));
  return nav;
}

function nextPathPoint(m, goal) {
  const path = findPath(walkerNav(m), m.player.x, m.player.y, goal.x, goal.y) ?? [];
  let i = path.length > 1 ? 1 : 0;
  while (i < path.length - 1 && Math.hypot(path[i].x - m.player.x, path[i].y - m.player.y) < 8) i++;
  return path[i] ?? goal;
}

/** Worst alarm any guard reaches over the horizon if the weaver follows `policy`. */
function risk(m, policy) {
  const c = cloneMission(m);
  const spotted = c.stats.spotted;
  let worst = 0;
  for (let i = 0; i < HORIZON && c.status === 'playing'; i++) {
    stepSimulation(c, policy(c, i), DT);
    c.fx.length = 0;
    for (const g of c.guards) worst = Math.max(worst, g.suspicion, g.state === 'alert' ? 1 : 0, g.state === 'investigate' || g.state === 'search' ? 0.5 : 0);
  }
  return c.status === 'caught' || c.stats.spotted > spotted ? 2 : worst;
}

function actionInput(a) {
  if (a.kind === 'E') return { interact: true };
  if (a.kind === 'T') return { selectTool: a.tool, useTool: true, aimX: (a.tx + 0.5) * TILE, aimY: (a.ty + 0.5) * TILE };
  return { weave: true, weaveX: (a.tx + 0.5) * TILE, weaveY: (a.ty + 0.5) * TILE };
}

/** Play one mission; `waypoints` are tile coordinates to pass through first. */
/** `onStep(m)`, if given, sees the real mission after every step (for measuring a run, never steering it). */
/** `drive`, if given, is { mission, step(input) }: the player then plays that mission (the browser QA
 * harness passes the live play screen's mission and a step that presses the matching keys). */
export function playMission(level, waypoints = [], maxSeconds = 300, onStep = null, drive = null, seed = 1) {
  // The crown and mirror deliberately call guards. Move during a search instead of waiting
  // for the whole garden to calm down. A real sighting still fails the GHOST proof.
  const safeEnough = level.id === 'hanging-gardens' ? 0.88 : 0.35;
  const m = drive?.mission ?? createMissionState(level, seed);
  const wps = waypoints.map(([x, y, kind, tx, ty, tool]) => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE, action: kind ? { kind, tx, ty, tool } : null }));
  let wi = 0;
  let safe = { x: m.player.x, y: m.player.y };
  let act = () => HOLD;
  let pending = null;
  let waitUntil = 0;
  const goal = () => {
    while (wi < wps.length && Math.hypot(wps[wi].x - m.player.x, wps[wi].y - m.player.y) < 10) {
      if (wps[wi].action?.kind === 'W') waitUntil = m.time + wps[wi].action.tx;
      else if (wps[wi].action) pending = actionInput(wps[wi].action);
      safe = wps[wi++];
    }
    if (wi < wps.length) return wps[wi];
    return m.objectives.items.find((it) => !it.taken) ?? m.objectives.cores.find((c) => !c.taken) ?? m.objectives.exits[0];
  };
  for (let step = 0; step < maxSeconds * 60 && m.status === 'playing'; step++) {
    if (m.time < waitUntil) act = () => ({ ...HOLD, wrap: m.stats.cores > 0 });
    else if (step % DECIDE_EVERY === 0) {
      const ahead = nextPathPoint(m, goal());
      const back = nextPathPoint(m, safe);
      // Carrying a core, it can also wrap it (hold C): dimmer, but only at a sneak.
      const W = m.stats.cores > 0 ? { wrap: true } : {};
      const advance = (c) => steer(c, ahead);
      const wrapped = (c) => ({ ...steer(c, ahead), ...W });
      const retreat = (c) => ({ ...steer(c, back), ...W });
      const hold = () => ({ ...HOLD, ...W });
      // A swinging vault bell will bring guards to where it rings: never wait for it, keep moving.
      if (m.bells.length) act = risk(m, (c, i) => (i < 30 ? advance(c) : hold())) <= risk(m, (c, i) => (i < 30 ? wrapped(c) : hold())) ? advance : wrapped;
      else if (risk(m, (c, i) => (i < 30 ? advance(c) : hold())) < safeEnough) act = advance;
      else if (W.wrap && risk(m, (c, i) => (i < 30 ? wrapped(c) : hold())) < safeEnough) act = wrapped;
      else if (risk(m, hold) <= risk(m, (c, i) => (i < 60 ? retreat(c) : hold()))) act = hold;
      else act = retreat;
    }
    if (drive) drive.step({ ...act(m), ...pending });
    else stepSimulation(m, { ...act(m), ...pending }, DT);
    if (onStep?.(m) === 'stop') break;
    pending = null;
    if (!drive) m.fx.length = 0;
  }
  return m;
}
