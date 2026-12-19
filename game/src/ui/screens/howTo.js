// How to play: the controls, the rules of being unseen, and who you are up against, on one page.
// The field guide draws the same figures the missions use, large, with each kind's real senses.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { drawGuardFigure, drawWeaverFigure } from '../../render/figures.js';
import { GUARD_KINDS } from '../../ai/guardKinds.js';
import { TILE } from '../../world/tilemap.js';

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

// One card per figure: who it is, what it senses and how to slip past it.
const GUIDE = [
  { kind: 'weaver', name: 'THE WEAVER · YOU', stat: 'SEEN IN LIGHT · HIDDEN IN SHADE',
    text: 'Weave through shade with Q. Turn screens, tilt mirrors, pull shutters with E. Throw a pebble, chime or veil.' },
  { kind: 'warden', beat: 'Learn the round; cross while he faces away.' },
  { kind: 'lamplighter', beat: 'Let him pass, then take the shade back.' },
  { kind: 'sentinel', beat: 'Keep to shade: what is dark he cannot see.' },
  { kind: 'listener', beat: 'Sneak on carpet and moss; never sprint near.' },
].map((c) => {
  const k = GUARD_KINDS[c.kind];
  if (!k) return c;
  return {
    ...c,
    name: k.title.toUpperCase(),
    stat: `SIGHT ${(k.sightRange / TILE).toFixed(1)} TILES · HEARING ×${k.hearing.toFixed(1)}`,
    text: `${k.rule[0].toUpperCase()}${k.rule.slice(1)}. ${c.beat} A mirror beam blinds him.`,
  };
});

function drawGuideCard(ctx, card, x, y, w, h, time) {
  drawPanel(ctx, x, y, w, h, card.kind === 'weaver' ? 'YOU' : 'THE WATCH');
  ctx.save();
  ctx.translate(x + w / 2, y + 150);
  ctx.scale(2.6, 2.6);
  const facing = Math.PI * 0.3;
  if (card.kind === 'weaver') drawWeaverFigure(ctx, { pace: 'still' }, facing, false, time, COLORS.weave);
  else drawGuardFigure(ctx, { kind: card.kind, x: 0, moving: false }, facing, time);
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT.uiBold;
  ctx.fillStyle = card.kind === 'weaver' ? COLORS.weave : COLORS.sun;
  ctx.fillText(card.name, x + w / 2, y + 196);
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(card.stat, x + w / 2, y + 214);
  ctx.font = FONT.ui;
  ctx.fillStyle = COLORS.text;
  let ly = y + 236;
  for (const line of wrapText(ctx, card.text, w - 24)) {
    ctx.fillText(line, x + w / 2, ly);
    ly += 17;
  }
  ctx.restore();
}

export function createHowToScreen(app) {
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BACK', 510, 738, 260, 40)];
  return {
    update(dt, events) {
      state.time += dt;
      if (navigateButtons(state, buttons, events, app.input.mouse) === 0 || events.pressed.includes('Escape')) app.go('title');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, 'HOW TO STAY UNSEEN', 46, FONT.big, COLORS.sun);
      drawPanel(ctx, 60, 80, 470, 270, 'CONTROLS');
      ctx.save();
      ctx.textBaseline = 'middle';
      CONTROLS.forEach(([k, v], i) => {
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.amber;
        ctx.fillText(k, 80, 116 + i * 30);
        ctx.font = FONT.ui;
        ctx.fillStyle = COLORS.text;
        ctx.fillText(v, 220, 116 + i * 30);
      });
      ctx.restore();
      drawPanel(ctx, 550, 80, 670, 270, 'THE RULES OF SHADE');
      ctx.save();
      ctx.font = FONT.ui;
      ctx.fillStyle = COLORS.text;
      let y = 126;
      for (const r of RULES) {
        for (const line of wrapText(ctx, r, 630)) {
          ctx.fillText(line, 570, y);
          y += 18;
        }
        y += 8;
      }
      ctx.restore();
      centerText(ctx, 'Rank: GHOST never seen · SHADOW seen once · INFILTRATOR up to 3 · SURVIVOR made it out', 370, FONT.ui, COLORS.weave);
      GUIDE.forEach((card, i) => drawGuideCard(ctx, card, 60 + i * 235, 388, 220, 334, state.time));
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
