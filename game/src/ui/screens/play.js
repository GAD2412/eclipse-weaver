// The mission screen: reads input, steps the simulation at a fixed rate, plays sounds for what
// happened, draws the level with the HUD around it, and hands off to the results card.
import { createMissionState, stepSimulation, shadeAt } from '../../core/simulation.js';
import { forecastWeave } from '../../abilities/shadowForecast.js';
import { previewThrow } from '../../tools/toolbelt.js';
import { planWeave } from '../../abilities/shadowWeave.js';
import { readMovement, isHeld } from '../../core/input.js';
import { FIELD_X, FIELD_Y, FIELD_H, FIELD_W, VIEW_W, VIEW_H } from '../../render/layout.js';
import { createSceneRenderer, consumeFx, renderScene } from '../../render/sceneRenderer.js';
import { createRunLog, logRunStep } from '../../missions/runLog.js';
import { drawTopBar, drawToolbelt } from '../hud.js';
import { drawWardenRoster } from '../wardenRoster.js';
import { drawWeaverStatus } from '../exposureMeter.js';
import { drawLegend, drawForecast } from '../legend.js';
import { drawHeadline } from '../headline.js';
import { drawCampaignPanel } from '../campaignPanel.js';
import { createPauseMenu, updatePauseMenu, drawPauseMenu } from './pauseMenu.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { levelOnShift, watchKey, watchesFor } from '../../missions/watchShifts.js';
import { missionScore, missionSeals } from '../../missions/scoring.js';
import { recordMissionResult, writeSave } from '../../progression/saveStore.js';
import { playFx, playGuardStep } from '../../audio/sfx.js';
import { setVolume } from '../../audio/synth.js';

const TOOL_KEYS = { Digit1: 'pebble', Digit2: 'chime', Digit3: 'veil' };
const END_DELAY = { caught: 1.4, extracted: 0.9 };

export function createPlayScreen(app, { index, shift = 0 }) {
  if (!watchesFor(CAMPAIGN[index]).includes(shift)) shift = 0;
  const level = levelOnShift(CAMPAIGN[index], shift);
  const key = watchKey(CAMPAIGN[index], shift);
  let m = createMissionState(level, 1000 + index);
  let sr = createSceneRenderer(m);
  let runLog = createRunLog();
  const pause = createPauseMenu();
  const guardStride = new Map();
  let endTimer = 0;
  let shake = 0;
  const idle = () => ({ interact: false, selectTool: null, useTool: false, aimX: 0, aimY: 0, weave: false, weaveX: 0, weaveY: 0 });
  let pending = idle();
  let routesHeld = false;
  let weaveHeld = false;
  let cancelled = false;
  let forecast = null; // the Shadow Forecast for the current weave aim, refreshed as aim or time moves

  /** Where the weave aims: the mouse in the field, else straight ahead at full reach. */
  function weaveAim() {
    const mouse = app.input.mouse;
    if (mouse.x >= FIELD_X && mouse.x < FIELD_X + FIELD_W && mouse.y >= FIELD_Y && mouse.y < FIELD_Y + FIELD_H) return { x: mouse.x - FIELD_X, y: mouse.y - FIELD_Y };
    return { x: m.player.x + Math.cos(m.player.facing) * 400, y: m.player.y + Math.sin(m.player.facing) * 400 };
  }

  function restart() {
    m = createMissionState(level, 1000 + index);
    sr = createSceneRenderer(m);
    runLog = createRunLog();
    endTimer = 0;
    forecast = null;
    weaveHeld = false;
    cancelled = isHeld(app.input, 'KeyQ');
    pending = idle();
    guardStride.clear();
  }

  function finish() {
    const stats = { ...m.stats };
    const won = m.status === 'extracted';
    const score = won ? missionScore(stats) : 0;
    let newBest = false;
    const seals = won ? missionSeals(stats, level) : [];
    if (won) {
      const prev = app.save.best[key];
      newBest = !prev || score > prev.score;
      app.save = recordMissionResult(app.save, index, key, { rank: m.rank, score, relics: stats.relics, seals }, CAMPAIGN.length);
      writeSave(app.storage, app.save);
    }
    app.go('results', { index, shift, outcome: m.status, stats, rank: m.rank, score, caughtBy: m.caughtBy, newBest, runLog, seals });
  }

  return {
    update(dt, events) {
      const settings = app.save.settings;
      if (pause.open) {
        const r = updatePauseMenu(pause, events, app.input.mouse, settings);
        if (r === 'resume') pause.open = false;
        if (r === 'retry') {
          pause.open = false;
          restart();
        }
        if (r === 'quit') app.go('missionSelect');
        if (r === 'changed') {
          setVolume(settings.volume);
          writeSave(app.storage, app.save);
        }
        return;
      }
      for (const code of events.pressed) {
        if (code === 'Escape') {
          pause.open = true;
          cancelled = true;
        }
        if (code === 'KeyR') restart();
        if (code === 'KeyE') pending.interact = true;
        if (TOOL_KEYS[code]) pending.selectTool = TOOL_KEYS[code];
      }
      const q = isHeld(app.input, 'KeyQ');
      for (const c of events.clicks) {
        if (c.button === 2 && (weaveHeld || q)) cancelled = true;
        if (c.button !== 0) continue;
        if (c.x >= FIELD_X && c.x < FIELD_X + FIELD_W && c.y >= FIELD_Y && c.y < FIELD_Y + FIELD_H) {
          pending.useTool = true;
          pending.aimX = c.x - FIELD_X;
          pending.aimY = c.y - FIELD_Y;
        }
      }
      routesHeld = isHeld(app.input, 'Tab');
      if (weaveHeld && !q && !cancelled && !pause.open) {
        const aim = weaveAim();
        Object.assign(pending, { weave: true, weaveX: aim.x, weaveY: aim.y });
      }
      if (!q) cancelled = false;
      weaveHeld = q && !cancelled;
      if (!weaveHeld || pending.interact || pending.useTool) forecast = null;

      if (m.status !== 'playing') {
        endTimer += dt;
        if (endTimer >= END_DELAY[m.status]) finish();
        return;
      }
      stepSimulation(m, { ...readMovement(app.input), wrap: isHeld(app.input, 'KeyC'), ...pending }, dt);
      pending = idle();
      for (const fx of m.fx) {
        playFx(fx);
        if ((fx.type === 'spotted' || fx.type === 'caught') && !settings.reducedFx) shake = 8;
      }
      consumeFx(sr, m.fx, m.time);
      logRunStep(runLog, m, m.fx);
      m.fx = [];
      for (const g of m.guards) {
        const prev = guardStride.get(g.id) ?? { x: g.x, y: g.y, acc: 0 };
        prev.acc += Math.hypot(g.x - prev.x, g.y - prev.y);
        prev.x = g.x;
        prev.y = g.y;
        if (prev.acc > 34) {
          prev.acc = 0;
          playGuardStep(g.x - m.player.x, g.y - m.player.y);
        }
        guardStride.set(g.id, prev);
      }
    },
    draw(ctx, dt) {
      const settings = app.save.settings;
      shake = Math.max(0, shake - dt * 30);
      ctx.fillStyle = '#120f26';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      const mouse = app.input.mouse;
      const inField = mouse.x >= FIELD_X && mouse.x < FIELD_X + FIELD_W && mouse.y >= FIELD_Y && mouse.y < FIELD_Y + FIELD_H;
      const aim = inField && !weaveHeld ? previewThrow(m, mouse.x - FIELD_X, mouse.y - FIELD_Y) : null;
      const weavePlan = weaveHeld && m.status === 'playing' ? (() => {
        const w = weaveAim();
        const plan = planWeave(m, w.x, w.y, (x, y) => shadeAt(m, x, y));
        if (plan && m.sun.wrapped) return { ...plan, ok: false, reason: 'Unwrap the core to weave' };
        if (plan?.ok) {
          const stale = !forecast || forecast.castsDouble !== plan.castsDouble || Math.hypot(forecast.x - plan.x, forecast.y - plan.y) > 6 || m.time - forecast.time > 0.25;
          if (stale) forecast = { castsDouble: plan.castsDouble, x: plan.x, y: plan.y, time: m.time, ...forecastWeave(m, w.x, w.y) };
          plan.forecast = forecast;
        }
        return plan;
      })() : null;
      renderScene(ctx, sr, m, { dt: pause.open ? 0 : dt, shake, showRoutes: routesHeld || settings.showRoutes, reducedFx: settings.reducedFx, aim, weavePlan });
      drawHeadline(ctx, m);
      drawTopBar(ctx, m, index + 1, CAMPAIGN.length, shift);
      drawToolbelt(ctx, m, aim);
      let y = FIELD_Y;
      y = drawWardenRoster(ctx, m, y) + 8;
      y = drawWeaverStatus(ctx, m, y) + 8;
      y = (weavePlan?.forecast ? drawForecast(ctx, y, m, weavePlan) : drawLegend(ctx, y, m)) + 8;
      drawCampaignPanel(ctx, y, index, app.save, VIEW_H - 8, shift);
      if (m.status === 'caught') drawOutcomeFlash(ctx, 'rgba(255, 40, 40, 0.18)');
      if (m.status === 'extracted') drawOutcomeFlash(ctx, 'rgba(62, 224, 208, 0.16)');
      if (pause.open) drawPauseMenu(ctx, pause, settings);
    },
    /** For automated tests and screenshots: the live mission. */
    get mission() {
      return m;
    },
  };
}

function drawOutcomeFlash(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
