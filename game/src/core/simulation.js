// One mission in progress: builds the world from a level file and advances it one fixed step at
// a time. Order each step: input -> weave -> player -> devices -> beams and glare -> light ->
// guards -> sound -> objectives.
import { parseTilemap, buildWallSegments } from '../world/tilemap.js';
import { createOccluderSet, updateDynamicOccluders } from '../world/occluderSet.js';
import { createSunScreen, updateSunScreen, sunScreenSegment, GRIND_LOUDNESS } from '../world/devices/sunScreen.js';
import { createShutter, updateShutter, RATTLE_LOUDNESS, shutterHandle } from '../world/devices/shutter.js';
import { createSunLamp, createLantern, updateSunLamp } from '../world/devices/sunLamp.js';
import { createHeliostat, beamSegment, applyGlare, MIRROR_GRIND_LOUDNESS } from '../world/devices/heliostat.js';
import { createWeave, planWeave, performWeave, updateWeave } from '../abilities/shadowWeave.js';
import { SUN, createCarriedSun, updateCarriedSun, carryMovement, plinthLamps } from '../abilities/stolenSun.js';
import { hasLineOfSight } from '../geometry/segments.js';
import { createGate, createReceiver, createLever, updateReceivers, updateGate, gateKeyed, gateMid, gateSegment, GATE_LOUDNESS } from '../world/devices/gate.js';

import { findInteraction, performInteraction } from '../world/interactions.js';
import { createNavGrid, updateNavForScreens } from '../navigation/navGrid.js';
import { computeLightExposure } from '../lighting/lightField.js';
import { createShadowCache } from '../lighting/shadowCache.js';
import { createSoundEvent, propagateSoundEvent, maskedLoudness } from '../perception/hearing.js';
import { createPlayer, updatePlayer } from '../entities/player.js';
import { createGuard, say, guardRoute } from '../entities/guard.js';
import { updateGuardBrain, onGuardHeard } from '../ai/guardBrain.js';
import { createToolbelt, updateToolbelt, useTool, selectTool } from '../tools/toolbelt.js';
import { createObjectives, resolveMissionObjectives } from '../missions/objectives.js';
import { evaluateGhostRank } from '../missions/scoring.js';
import { createRng } from './rng.js';

export function createMissionState(level, seed = 1) {
  const map = parseTilemap(level.map);
  const occluders = createOccluderSet(buildWallSegments(map));
  const screens = (level.screens ?? []).map(createSunScreen);
  const shutters = (level.shutters ?? []).map(createShutter);
  const mirrors = (level.mirrors ?? []).map(createHeliostat);
  const lamps = (level.lights ?? []).map(createSunLamp);
  const guards = (level.guards ?? []).map(createGuard);
  const lanterns = guards.filter((g) => g.def.lantern).map(createLantern);
  const nav = createNavGrid(map);
  const gates = (level.gates ?? []).map(createGate);
  updateDynamicOccluders(occluders, screens, shutters, gates);
  updateNavForScreens(nav, screens, gates);
  const objectives = createObjectives(map.markers, level.items);
  const fed = plinthLamps(objectives.cores, lamps, (ax, ay, bx, by) => hasLineOfSight(ax, ay, bx, by, occluders.all));
  objectives.cores.forEach((c, i) => { c.feeds = fed[i]; });
  return {
    level, map, occluders, screens, shutters, mirrors, lamps, lanterns, guards, nav, gates,
    receivers: (level.receivers ?? []).map(createReceiver),
    levers: (level.levers ?? []).map(createLever),
    passes: 0,
    beams: mirrors.map((h) => beamSegment(h, occluders.all)),
    weave: createWeave(level.weave ?? 2),
    sun: createCarriedSun(),
    bells: [],
    shadowCache: createShadowCache(),
    player: createPlayer(map.markers.start),
    tools: createToolbelt(level.tools ?? {}),
    objectives,
    machines: map.markers.machines,
    rng: createRng(seed),
    time: 0,
    status: 'playing',
    exposure: 0,
    sounds: [],
    fx: [],
    prompt: null,
    caughtBy: null,
    stats: { spotted: 0, alarms: 0, nearMisses: 0, time: 0, relics: 0, toolsUsed: 0, screensTurned: 0, mirrorsTurned: 0, weaves: 0, diversions: 0, dazzles: 0, guardsDazzled: 0, cores: 0 },
  };
}

export function allLights(m) {
  const lamps = m.lamps.filter((l) => !l.dead);
  return m.sun.radius > 0 ? lamps.concat(m.lanterns, [m.sun]) : lamps.concat(m.lanterns);
}

/** Light at a point exactly as the guards judge it: lamps, lanterns, mirror beams and veils. */
export function exposureAt(m, x, y) {
  return computeLightExposure(x, y, allLights(m), m.occluders.all, m.tools.veils, m.beams);
}

/**
 * The palace's own light at a point, leaving out the sun the weaver carries. A weave judges its
 * landing by this (the shade is there whether or not you bring a light into it), and threads
 * re-spin by it while the core is wrapped. Guards always judge by exposureAt.
 */
export function shadeAt(m, x, y) {
  const lights = allLights(m).filter((l) => l !== m.sun);
  return computeLightExposure(x, y, lights, m.occluders.all, m.tools.veils, m.beams);
}

export function stepSimulation(m, input, dt) {
  if (m.status !== 'playing') return;
  m.time += dt;
  m.stats.time = m.time;
  const queue = [];
  const emitSound = (ev) => queue.push(ev);

  // Interaction and tools.
  const action = findInteraction(m);
  m.prompt = action?.text ?? null;
  if (input.interact) {
    const r = performInteraction(m, action);
    if (r === 'screenTurned') m.stats.screensTurned++;
    if (r === 'mirrorTurned') m.stats.mirrorsTurned++;
    if (r === 'shutterMoved') {
      const h = shutterHandle(action.device);
      emitSound(createSoundEvent(h.x, h.y, RATTLE_LOUDNESS, 'rattle'));
    }
    if (r === 'leverThrown') {
      const l = action.device;
      emitSound(createSoundEvent(l.x, l.y, GATE_LOUDNESS, 'lever'));
      if (l.reroute) rerouteGuard(m, l);
    }
    if (r) m.fx.push({ type: r, x: m.player.x, y: m.player.y, on: action.device?.on });
  }
  if (input.selectTool) selectTool(m.tools, input.selectTool);
  if (input.useTool && useTool(m.tools, m.player, input.aimX, input.aimY, m.occluders.all)) {
    m.stats.toolsUsed++;
    m.fx.push({ type: 'throw', tool: m.tools.selected, x: m.player.x, y: m.player.y });
  }

  // Shadow weave: step along a thread of dusk to the aimed spot, if it is shaded and in reach.
  if (input.weave && m.sun.wrapped) m.fx.push({ type: 'weaveFailed', x: m.player.x, y: m.player.y, reason: 'Unwrap the core to weave' });
  else if (input.weave) {
    const plan = planWeave(m, input.weaveX, input.weaveY, (x, y) => shadeAt(m, x, y));
    if (plan?.ok) {
      m.fx.push(performWeave(m, plan));
      m.stats.weaves++;
    } else if (plan) m.fx.push({ type: 'weaveFailed', x: m.player.x, y: m.player.y, reason: plan.reason });
  }

  // Player.
  const screenSegs = m.screens.map(sunScreenSegment).concat(m.gates.map(gateSegment).filter(Boolean));
  if (!m.player.hidden) {
    updatePlayer(m.player, carryMovement(m.sun, input), m.map, screenSegs, dt, (x, y, loud, surface) => {
      emitSound(createSoundEvent(x, y, loud, 'footstep'));
      m.fx.push({ type: 'step', x, y, surface, loud });
    });
  } else m.player.pace = 'still';

  // Devices: screens grind while turning, shutters slide, beams sweep.
  let occChanged = false;
  let screenMoved = false;
  for (const s of m.screens) {
    if (updateSunScreen(s, dt, (x, y) => emitSound(createSoundEvent(x, y, GRIND_LOUDNESS, 'grind')))) screenMoved = true;
  }
  for (const s of m.shutters) if (updateShutter(s, dt)) occChanged = true;
  for (const h of m.mirrors) updateSunScreen(h, dt, (x, y) => emitSound(createSoundEvent(x, y, MIRROR_GRIND_LOUDNESS, 'grind')));
  for (const l of m.lamps) updateSunLamp(l, m.time);
  if (screenMoved || occChanged) updateDynamicOccluders(m.occluders, m.screens, m.shutters, m.gates);
  if (screenMoved) updateNavForScreens(m.nav, m.screens, m.gates);
  updateCarriedSun(m.sun, m.player, m.stats.cores, !!input.wrap);
  m.player.glowing = m.sun.radius > 0 && !m.sun.wrapped;
  for (const l of m.lanterns) {
    const g = m.guards.find((q) => q.id === l.owner);
    l.x = g.x;
    l.y = g.y;
  }

  // Mirror beams follow their mirrors and stop at walls and screens; anyone standing in one is dazzled.
  m.beams = m.mirrors.map((h) => beamSegment(h, m.occluders.all));

  // Brass eyes read those same beams; gates answer their keys, grinding as they start to move.
  for (const r of updateReceivers(m.receivers, m.beams)) m.fx.push({ type: r.lit ? 'receiverLit' : 'receiverDark', x: r.x, y: r.y });
  let gateMoved = false;
  for (const g of m.gates) {
    const r = updateGate(g, gateKeyed(g, m), [m.player, ...m.guards], dt);
    if (!r) continue;
    gateMoved = true;
    if (r === 'started') {
      const mid = gateMid(g);
      emitSound(createSoundEvent(mid.x, mid.y, GATE_LOUDNESS, 'gate', 'world'));
      m.fx.push({ type: g.wantOpen ? 'gateOpening' : 'gateClosing', x: mid.x, y: mid.y });
    }
  }
  if (gateMoved) {
    updateDynamicOccluders(m.occluders, m.screens, m.shutters, m.gates);
    updateNavForScreens(m.nav, m.screens, m.gates);
  }
  applyGlare(m.guards, m.beams, dt, (g) => {
    say(g, 'Agh! The glare!');
    m.stats.dazzles++;
    if (!g.everDazzled) {
      g.everDazzled = true;
      m.stats.guardsDazzled++;
    }
    m.fx.push({ type: 'dazzle', x: g.x, y: g.y, name: g.name });
  });

  // Light at the player, then the guards think.
  m.exposure = m.player.hidden ? 0 : exposureAt(m, m.player.x, m.player.y);
  const restLight = m.sun.radius > 0 && m.sun.wrapped ? shadeAt(m, m.player.x, m.player.y) : m.exposure;
  if (updateWeave(m.weave, restLight, dt)) m.fx.push({ type: 'threadSpun', x: m.player.x, y: m.player.y });
  const ctx = {
    double: m.weave.double, nav: m.nav, rng: m.rng, time: m.time, player: m.player, exposure: m.exposure, segments: m.occluders.all, guards: m.guards,
    emit: (type, payload) => onGuardEvent(m, type, payload),
  };
  const before = ctx.double?.fooled.length ?? 0;
  for (const g of m.guards) updateGuardBrain(g, ctx, dt);
  if (ctx.double) m.stats.diversions += ctx.double.fooled.length - before;

  // Tools land and make their noises; every sound this step reaches whoever can hear it.
  updateToolbelt(m.tools, dt, emitSound);
  for (const b of m.bells) if ((b.in -= dt) <= 0) emitSound(createSoundEvent(b.x, b.y, SUN.bell, 'bell', 'world'));
  m.bells = m.bells.filter((b) => b.in > 0);
  for (const ev of queue) {
    ev.reach = maskedLoudness(ev, m.machines);
    for (const { guard, strength } of propagateSoundEvent(ev, m.guards, m.occluders.all, m.machines)) {
      if (ev.kind === 'footstep' && strength < 0.15) continue;
      onGuardHeard(guard, ev, strength, ctx);
    }
    m.sounds.push(ev);
    if (ev.kind !== 'footstep') m.fx.push({ type: 'sound', kind: ev.kind, x: ev.x, y: ev.y });
  }
  for (const s of m.sounds) s.age += dt;
  m.sounds = m.sounds.filter((s) => s.age < 1.2);

  // Objectives.
  for (const e of resolveMissionObjectives(m.objectives, m.player)) {
    if (e === 'core') {
      m.stats.cores++;
      // The vault bell starts to swing: it rings at the empty plinth a moment later, so the
      // guards who answer it come to the vault, and a quick thief is already gone.
      m.bells.push({ x: m.player.x, y: m.player.y, in: SUN.bellDelay });
      // The lamps the core fed go dark: the vault falls into shade, and you carry its only light.
      const core = m.objectives.cores.find((c) => c.taken && !c.dimmed);
      if (core) {
        core.dimmed = true;
        for (const l of m.lamps) if (core.feeds.includes(l.id)) l.dead = true;
        if (core.feeds.length) m.fx.push({ type: 'lampsDie', x: core.x, y: core.y, count: core.feeds.length });
      }
      m.fx.push({ type: 'bellSwing', x: m.player.x, y: m.player.y });
    }
    if (e === 'relic') m.stats.relics++;
    if (e === 'item:pass') m.passes++;
    if (e.startsWith('item:')) {
      m.fx.push({ type: 'item', kind: e.slice(5), x: m.player.x, y: m.player.y });
      continue;
    }
    m.fx.push({ type: e, x: m.player.x, y: m.player.y });
    if (e === 'extract') {
      m.status = 'extracted';
      m.rank = evaluateGhostRank(m.stats);
    }
  }
}

function onGuardEvent(m, type, payload) {
  if (type === 'spotted') {
    m.stats.spotted++;
    m.fx.push({ type: 'spotted', x: payload.x, y: payload.y, name: payload.name });
  } else if (type === 'alarm') {
    m.stats.alarms += payload.answered.length ? 1 : 0;
  } else if (type === 'nearMiss') {
    m.stats.nearMisses++;
    m.fx.push({ type: 'nearMiss', x: m.player.x, y: m.player.y, name: payload.name });
  } else if (type === 'lostSight') {
    m.fx.push({ type: 'lostSight', x: payload.x, y: payload.y });
  } else if (type === 'caught' && m.status === 'playing') {
    m.status = 'caught';
    m.caughtBy = payload.name;
    m.fx.push({ type: 'caught', x: m.player.x, y: m.player.y });
  }
}

/** A thrown watch lever sends its guard on a new round (and back again when reset). */
function rerouteGuard(m, lever) {
  const g = m.guards.find((q) => q.name === lever.reroute.guard);
  if (!g) return;
  if (!g.firstRound) g.firstRound = { route: g.route, post: g.post };
  if (lever.on) {
    g.route = guardRoute(lever.reroute.route);
    g.post = null;
  } else Object.assign(g, g.firstRound);
  g.routeIndex = 0;
  say(g, lever.on ? 'New orders from the board. Moving.' : 'Back to the old round.');
}
