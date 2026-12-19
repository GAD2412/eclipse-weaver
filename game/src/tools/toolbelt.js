// The weaver's three tools and what each does when it lands:
//  pebble     - one sharp clatter; the nearest guards walk over to look
//  chime      - a brass decoy that rings three times after a delay; pulls guards from afar
//  shade veil - a bloom of woven dusk that puts the floor under it in shadow for a while
import { launch, fly } from './thrownObject.js';
import { createSoundEvent, propagateSoundEvent } from '../perception/hearing.js';

export const TOOLS = {
  pebble: { key: '1', name: 'Pebble', hint: 'Throw: the clatter draws a guard', loudness: 165 },
  chime: { key: '2', name: 'Chime Decoy', hint: 'Rings 3 times after 1.5 s: lures from afar', loudness: 240 },
  veil: { key: '3', name: 'Shade Veil', hint: 'Blooms a pool of shadow for 9 s', radius: 64, duration: 9 },
};

export function createToolbelt(counts) {
  return { counts: { pebble: counts.pebble ?? 0, chime: counts.chime ?? 0, veil: counts.veil ?? 0 }, selected: 'pebble', inFlight: [], chimes: [], veils: [], used: 0 };
}

export function selectTool(belt, name) {
  if (TOOLS[name]) belt.selected = name;
}

// A snapshot of earshot at the real impact point, before the guards move or a gate slides.
export function previewThrow(m, tx, ty) {
  const kind = m.tools.selected;
  if (!m.tools.counts[kind]) return null;
  const { x1: x, y1: y } = launch(m.player.x, m.player.y, tx, ty, m.occluders.all);
  if (kind === 'veil') return { x, y, radius: TOOLS.veil.radius };
  const sound = createSoundEvent(x, y, TOOLS[kind].loudness, kind, 'tool');
  const listeners = propagateSoundEvent(sound, m.guards, m.occluders.all, m.machines);
  return { x, y, earshot: listeners.map(({ guard }) => guard.name) };
}

/** Throw the selected tool at (tx,ty). Returns false when none are left. */
export function useTool(belt, from, tx, ty, segments) {
  const kind = belt.selected;
  if ((belt.counts[kind] ?? 0) <= 0) return false;
  belt.counts[kind]--;
  belt.used++;
  belt.inFlight.push({ kind, flight: launch(from.x, from.y, tx, ty, segments) });
  return true;
}

/** Advance thrown tools, ringing chimes and fading veils; emit(sound) for every sound made. */
export function updateToolbelt(belt, dt, emit) {
  for (const item of belt.inFlight) {
    if (!fly(item.flight, dt)) continue;
    const { x1: x, y1: y } = item.flight;
    if (item.kind === 'pebble') emit(createSoundEvent(x, y, TOOLS.pebble.loudness, 'pebble', 'tool'));
    if (item.kind === 'chime') belt.chimes.push({ x, y, delay: 1.5, rings: 3, gap: 0 });
    if (item.kind === 'veil') belt.veils.push({ x, y, radius: TOOLS.veil.radius, life: TOOLS.veil.duration, max: TOOLS.veil.duration });
  }
  belt.inFlight = belt.inFlight.filter((i) => !i.flight.landed);

  for (const c of belt.chimes) {
    if (c.delay > 0) {
      c.delay -= dt;
      continue;
    }
    c.gap -= dt;
    if (c.gap <= 0 && c.rings > 0) {
      c.rings--;
      c.gap = 1;
      emit(createSoundEvent(c.x, c.y, TOOLS.chime.loudness, 'chime', 'tool'));
    }
  }
  belt.chimes = belt.chimes.filter((c) => c.rings > 0 || c.gap > 0);

  for (const v of belt.veils) v.life -= dt;
  belt.veils = belt.veils.filter((v) => v.life > 0);
}
