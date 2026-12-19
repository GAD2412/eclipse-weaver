// Pause overlay drawn over the frozen mission: resume, retry, settings (volume, reduced effects,
// always-on patrol routes) and quit.
import { VIEW_W, VIEW_H } from '../../render/layout.js';
import { COLORS, FONT } from '../theme.js';
import { centerText, makeButton, drawButton, navigateButtons } from './menuKit.js';

export function createPauseMenu() {
  const x = VIEW_W / 2 - 150;
  return { open: false, state: { focus: 0 }, buttons: ['RESUME', 'RETRY', 'VOLUME', 'EFFECTS', 'ROUTES', 'QUIT TO MISSIONS'].map((l, i) => makeButton(l, x, 250 + i * 56, 300)) };
}

/** Returns 'resume' | 'retry' | 'quit' | 'changed' | null. */
export function updatePauseMenu(pm, events, mouse, settings) {
  if (events.pressed.includes('Escape')) return 'resume';
  const i = navigateButtons(pm.state, pm.buttons, events, mouse);
  if (i === 0) return 'resume';
  if (i === 1) return 'retry';
  if (i === 2) {
    settings.volume = settings.volume >= 1 ? 0 : Math.round((settings.volume + 0.25) * 100) / 100;
    return 'changed';
  }
  if (i === 3) {
    settings.reducedFx = !settings.reducedFx;
    return 'changed';
  }
  if (i === 4) {
    settings.showRoutes = !settings.showRoutes;
    return 'changed';
  }
  if (i === 5) return 'quit';
  return null;
}

const CONTROLS = 'WASD move · Shift sneak · Space sprint · Q weave · E use · 1 2 3 + click throw · Tab routes · R retry';

export function drawPauseMenu(ctx, pm, settings) {
  ctx.fillStyle = 'rgba(14, 11, 32, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  centerText(ctx, 'PAUSED', 190, FONT.big, COLORS.sun);
  const labels = {
    VOLUME: `VOLUME · ${Math.round(settings.volume * 100)}%`,
    EFFECTS: `SCREEN SHAKE & DUST · ${settings.reducedFx ? 'OFF' : 'ON'}`,
    ROUTES: `PATROL ROUTES ALWAYS · ${settings.showRoutes ? 'ON' : 'OFF'}`,
  };
  pm.buttons.forEach((b, i) => drawButton(ctx, { ...b, label: labels[b.label] ?? b.label }, i === pm.state.focus));
  centerText(ctx, CONTROLS, 610, FONT.ui, COLORS.textDim);
}
