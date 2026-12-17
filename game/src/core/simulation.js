// One mission in progress: builds the world from a level file and advances it one fixed step at
// a time. Order each step: input -> player -> devices -> light -> guards -> sound -> objectives.
import { parseTilemap, buildWallSegments } from '../world/tilemap.js';
import { createOccluderSet, updateDynamicOccluders } from '../world/occluderSet.js';
import { createSunScreen, updateSunScreen, sunScreenSegment, GRIND_LOUDNESS } from '../world/devices/sunScreen.js';
import { createShutter, updateShutter, RATTLE_LOUDNESS, shutterHandle } from '../world/devices/shutter.js';
import { createSunLamp, createLantern, updateSunLamp } from '../world/devices/sunLamp.js';
import { findInteraction, performInteraction } from '../world/interactions.js';
import { createNavGrid, updateNavForScreens } from '../navigation/navGrid.js';
import { computeLightExposure } from '../lighting/lightField.js';
import { createShadowCache } from '../lighting/shadowCache.js';
import { createSoundEvent, propagateSoundEvent, maskedLoudness } from '../perception/hearing.js';
import { createPlayer, updatePlayer } from '../entities/player.js';
import { createGuard } from '../entities/guard.js';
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
  const lamps = (level.lights ?? []).map(createSunLamp);
  const guards = (level.guards ?? []).map(createGuard);
  const lanterns = guards.filter((g) => g.def.lantern).map(createLantern);
  const nav = createNavGrid(map);
  updateDynamicOccluders(occluders, screens, shutters);
  updateNavForScreens(nav, screens);
  return {
    level, map, occluders, screens, shutters, lamps, lanterns, guards, nav,
    shadowCache: createShadowCache(),
    player: createPlayer(map.markers.start),
    tools: createToolbelt(level.tools ?? {}),
    objectives: createObjectives(map.markers),
    machines: map.markers.machines,
    rng: createRng(seed),
    time: 0,
    status: 'playing',
    exposure: 0,
    sounds: [],
    fx: [],
    prompt: null,
    caughtBy: null,
    stats: { spotted: 0, alarms: 0, nearMisses: 0, time: 0, relics: 0, toolsUsed: 0, screensTurned: 0, cores: 0 },
  };
}

export function allLights(m) {
  return m.lanterns.length ? m.lamps.concat(m.lanterns) : m.lamps;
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
    if (r === 'shutterMoved') {
      const h = shutterHandle(action.device);
      emitSound(createSoundEvent(h.x, h.y, RATTLE_LOUDNESS, 'rattle'));
    }
    if (r) m.fx.push({ type: r, x: m.player.x, y: m.player.y });
  }
  if (input.selectTool) selectTool(m.tools, input.selectTool);
  if (input.useTool && useTool(m.tools, m.player, input.aimX, input.aimY, m.occluders.all)) {
    m.stats.toolsUsed++;
    m.fx.push({ type: 'throw', tool: m.tools.selected, x: m.player.x, y: m.player.y });
  }

  // Player.
  const screenSegs = m.screens.map(sunScreenSegment);
  if (!m.player.hidden) {
    updatePlayer(m.player, input, m.map, screenSegs, dt, (x, y, loud, surface) => {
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
  for (const l of m.lamps) updateSunLamp(l, m.time);
  if (screenMoved || occChanged) updateDynamicOccluders(m.occluders, m.screens, m.shutters);
  if (screenMoved) updateNavForScreens(m.nav, m.screens);
  for (const l of m.lanterns) {
    const g = m.guards.find((q) => q.id === l.owner);
    l.x = g.x;
    l.y = g.y;
  }

  // Light at the player, then the guards think.
  m.exposure = m.player.hidden ? 0 : computeLightExposure(m.player.x, m.player.y, allLights(m), m.occluders.all, m.tools.veils);
  const ctx = {
    nav: m.nav, rng: m.rng, time: m.time, player: m.player, exposure: m.exposure, segments: m.occluders.all, guards: m.guards,
    emit: (type, payload) => onGuardEvent(m, type, payload),
  };
  for (const g of m.guards) updateGuardBrain(g, ctx, dt);

  // Tools land and make their noises; every sound this step reaches whoever can hear it.
  updateToolbelt(m.tools, dt, emitSound);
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
    if (e === 'core') m.stats.cores++;
    if (e === 'relic') m.stats.relics++;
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
    m.fx.push({ type: 'nearMiss', x: m.player.x, y: m.player.y });
  } else if (type === 'lostSight') {
    m.fx.push({ type: 'lostSight', x: payload.x, y: payload.y });
  } else if (type === 'caught' && m.status === 'playing') {
    m.status = 'caught';
    m.caughtBy = payload.name;
    m.fx.push({ type: 'caught', x: m.player.x, y: m.player.y });
  }
}
