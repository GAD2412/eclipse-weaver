// How to play: the controls and the four rules of being unseen, on one page.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';

const CONTROLS = [
  ['WASD / Arrows', 'Move'],
  ['Shift (hold)', 'Sneak: slow and quiet'],
  ['Space (hold)', 'Sprint: fast and loud'],
  ['E', 'Turn a screen · tilt a mirror · pull a shutter · hide'],
  ['Q (hold, release)', 'Weave: step through shade to the cursor'],
  ['1 2 3 + click', 'Choose and throw a tool at the cursor'],
  ['Tab', 'Show every patrol route'],
  ['R · Esc', 'Retry the mission · pause'],
];

const RULES = [
  'Guards see along their cones. In shade they need far longer to notice you; in lamplight, very little time.',
  'Turning a sun-screen moves its shadow and blocks sight, but the gears grind: anyone nearby comes to look.',
  'Footsteps carry. Carpet and moss are hushed, gravel and brass grates are loud, machines drown everything.',
  'Seen? Break line of sight and hide. They search your last seen spot, then return to their rounds.',
  'Mirrors throw sunbeams: a guard caught in one is blind for seconds, but the beam lights you too. The weave only lands in shade; rest in deep shadow to re-spin its threads.',
];

export function createHowToScreen(app) {
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BACK', 510, 690)];
  return {
    update(dt, events) {
      state.time += dt;
      if (navigateButtons(state, buttons, events, app.input.mouse) === 0 || events.pressed.includes('Escape')) app.go('title');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, 'HOW TO STAY UNSEEN', 70, FONT.big, COLORS.sun);
      drawPanel(ctx, 140, 120, 470, 340, 'CONTROLS');
      ctx.save();
      ctx.textBaseline = 'middle';
      CONTROLS.forEach(([k, v], i) => {
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.amber;
        ctx.fillText(k, 160, 162 + i * 36);
        ctx.font = FONT.ui;
        ctx.fillStyle = COLORS.text;
        ctx.fillText(v, 300, 162 + i * 36);
      });
      ctx.restore();
      drawPanel(ctx, 630, 120, 510, 340, 'THE RULES OF SHADE');
      ctx.save();
      ctx.font = FONT.ui;
      ctx.fillStyle = COLORS.text;
      let y = 160;
      for (const r of RULES) {
        for (const line of wrapText(ctx, r, 470)) {
          ctx.fillText(line, 650, y);
          y += 18;
        }
        y += 10;
      }
      ctx.restore();
      centerText(ctx, 'Rank: GHOST never seen · SHADOW seen once · INFILTRATOR up to 3 · SURVIVOR made it out', 510, FONT.ui, COLORS.weave);
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
