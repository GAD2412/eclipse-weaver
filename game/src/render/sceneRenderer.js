// Draws one frame of the level in a fixed order so the important things are always on top:
// floor and walls, light and shade, devices, cones, sounds, actors, then words.
import { drawGates, drawReceivers, drawLevers, drawItems } from './securityArt.js';
import { FIELD_X, FIELD_Y, FIELD_W, FIELD_H } from './layout.js';
import { TILE } from '../world/tilemap.js';
import { drawDistrict } from './district.js';
import { createLightLayer, drawLighting } from './lightLayer.js';
import { drawVisionCones } from './visionCones.js';
import { drawSunDouble, drawPlayer, drawGuard } from './actors.js';
import { drawScreens, drawMirrors, drawShutters, drawLampFixtures, drawMachines } from './devices.js';
import { createWeaveTrails, addWeaveTrail, updateWeaveTrails, drawWeaveTrails, drawForecastTrails, drawWeavePreview } from './fx/weaveThreads.js';
import { drawObjectives } from './objectiveArt.js';
import { drawRoomLabels, drawHints, drawSpeechBubbles, drawLastSeenMarkers } from './labels.js';
import { drawPatrolRoutes } from './patrolRoutes.js';
import { drawNoiseRings, createFootprints, updateFootprints, drawFootprints } from './noiseRings.js';
import { createParticles, particlesFromFx, updateParticles, drawParticles, drawDustInLight } from './fx/particles.js';
import { createCallouts, calloutFromFx, updateCallouts, drawCallouts } from '../ui/callouts.js';
import { allLights } from '../core/simulation.js';
import { flightPosition } from '../tools/thrownObject.js';

export function createSceneRenderer(m) {
  const base = document.createElement('canvas');
  base.width = FIELD_W;
  base.height = FIELD_H;
  const b = base.getContext('2d');
  drawDistrict(b, m.map, m.level);
  // Only the stone paths receive shadows. The city below is in daylight.
  const paths = new Path2D();
  if (m.level.palette === 'gardens') {
    m.map.cells.forEach((cell, i) => {
      if (!cell.solid) paths.rect((i % m.map.width) * TILE, Math.floor(i / m.map.width) * TILE, TILE, TILE);
    });
  }
  return { base, paths, light: createLightLayer(FIELD_W, FIELD_H), footprints: createFootprints(), particles: createParticles(), callouts: createCallouts(), trails: createWeaveTrails() };
}

/** Feed this frame's simulation events to the visual effects. */
export function consumeFx(sr, fxList, time) {
  for (const fx of fxList) {
    particlesFromFx(sr.particles, fx);
    calloutFromFx(sr.callouts, fx, time);
    if (fx.type === 'weave') addWeaveTrail(sr.trails, fx);
  }
}

export function renderScene(ctx, sr, m, opts) {
  const dt = opts.dt;
  updateFootprints(sr.footprints, m.guards, dt);
  updateParticles(sr.particles, dt);
  updateCallouts(sr.callouts, dt);
  updateWeaveTrails(sr.trails, dt);

  ctx.save();
  ctx.translate(FIELD_X + (opts.shake ?? 0) * (Math.random() - 0.5), FIELD_Y + (opts.shake ?? 0) * (Math.random() - 0.5));
  ctx.beginPath();
  ctx.rect(0, 0, FIELD_W, FIELD_H);
  ctx.clip();
  ctx.drawImage(sr.base, 0, 0);
  drawFootprints(ctx, sr.footprints);
  ctx.save();
  if (m.level.palette === 'gardens') ctx.clip(sr.paths);
  const polys = drawLighting(ctx, sr.light, m, allLights(m), m.tools.veils);
  ctx.restore();
  drawDustInLight(ctx, polys, m.time, opts.reducedFx);
  drawMachines(ctx, m.machines, m.time, m.level.palette);
  drawPatrolRoutes(ctx, m.guards, opts.showRoutes, m.nav);
  drawObjectives(ctx, m.objectives, m.time);
  drawItems(ctx, m.objectives.items, m.time);
  drawReceivers(ctx, m.receivers, m.time);
  drawLevers(ctx, m.levers);
  drawShutters(ctx, m.shutters);
  drawScreens(ctx, m.screens, m.player);
  drawMirrors(ctx, m.mirrors, m.player, m.time);
  drawGates(ctx, m.gates, m.time);
  drawLampFixtures(ctx, m.lamps, m.time, m.level.palette);
  drawVisionCones(ctx, m);
  drawNoiseRings(ctx, m.sounds);
  drawThrownTools(ctx, m.tools);
  if (opts.weavePlan?.forecast) drawForecastTrails(ctx, opts.weavePlan.forecast, m.guards, m.time);
  drawWeaveTrails(ctx, sr.trails, m.time);
  if (m.weave.double) drawSunDouble(ctx, m.weave.double, m.time);
  // Standing figures overlap, so the nearer (lower) one is drawn last.
  const actors = [...m.guards.map((g) => [g, () => drawGuard(ctx, g, m.time)]), [m.player, () => drawPlayer(ctx, m.player, m.exposure, m.time, m.sun)]];
  for (const [o, draw] of actors.sort((a, b) => a[0].y - b[0].y)) drawLarge(ctx, o, draw);
  drawGates(ctx, m.gates, m.time, true);
  drawLastSeenMarkers(ctx, m.guards, m.time);
  drawRoomLabels(ctx, m.level);
  drawHints(ctx, m.level, m.player);
  drawSpeechBubbles(ctx, m.guards, m.player);
  drawParticles(ctx, sr.particles);
  drawCallouts(ctx, sr.callouts);
  if (opts.weavePlan) drawWeavePreview(ctx, m.player, opts.weavePlan, m.weave.threads, m.time);
  else if (opts.aim) drawAim(ctx, m, opts.aim);
  ctx.restore();
}

// Actors and their tags are drawn a third larger than the figures' own scale, so guards and the
// weaver stay readable when the whole level is seen at once.
const ACTOR_SCALE = 1.3;
function drawLarge(ctx, o, draw) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(ACTOR_SCALE, ACTOR_SCALE);
  ctx.translate(-o.x, -o.y);
  draw();
  ctx.restore();
}

function drawThrownTools(ctx, belt) {
  ctx.save();
  for (const item of belt.inFlight) {
    const p = flightPosition(item.flight);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = item.kind === 'veil' ? '#6d3f99' : item.kind === 'chime' ? '#ffd77a' : '#e8e0d0';
    ctx.beginPath();
    ctx.arc(p.x, p.y - p.lift, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const c of belt.chimes) {
    ctx.fillStyle = '#ffd77a';
    ctx.beginPath();
    ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAim(ctx, m, aim) {
  const p = m.player;
  const { x, y } = aim;
  ctx.save();
  ctx.strokeStyle = 'rgba(62, 224, 208, 0.7)';
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  if (aim.radius) {
    ctx.arc(x, y, aim.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(51, 20, 90, 0.3)';
    ctx.fill();
  } else ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
