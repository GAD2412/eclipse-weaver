// A record of one run for the results map: the weaver's path, sampled a few times a second, and
// the moments worth pointing at (spotted, near misses, weaves, devices worked, tools, dazzles).

const MARKED = new Set(['spotted', 'nearMiss', 'weave', 'dazzle', 'screenTurned', 'mirrorTurned', 'shutterMoved', 'throw', 'core', 'caught']);
const SAMPLE = 0.25;

export function createRunLog() {
  return { path: [], marks: [], last: -Infinity };
}

/** Call once per simulation step with the step's fx, before they are cleared. */
export function logRunStep(log, m, fxList) {
  if (m.time - log.last >= SAMPLE) {
    log.path.push([m.player.x, m.player.y]);
    log.last = m.time;
  }
  for (const fx of fxList) {
    if (!MARKED.has(fx.type)) continue;
    // A guard whose round crosses a beam is dazzled every lap: mark the first time only.
    if (fx.type === 'dazzle' && log.marks.some((k) => k.type === 'dazzle' && k.name === fx.name)) continue;
    log.marks.push({ type: fx.type, x: fx.x, y: fx.y, fromX: fx.fromX, fromY: fx.fromY, name: fx.name });
  }
}
