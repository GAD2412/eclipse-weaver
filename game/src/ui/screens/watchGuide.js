// Know the watch: the weaver and the four kinds of guard, drawn large with the same figures the
// missions use, each with its real senses (from GUARD_KINDS), where it serves and how to slip past.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { drawGuardFigure, drawWeaverFigure } from '../../render/figures.js';
import { GUARD_KINDS } from '../../ai/guardKinds.js';
import { TILE } from '../../world/tilemap.js';
import { CAMPAIGN } from '../../missions/campaign.js';

const heistsWith = (kind) => CAMPAIGN.filter((l) => l.guards.some((g) => g.kind === kind)).length;

const GUIDE = [
  { kind: 'weaver', name: 'THE WEAVER', stat: 'SEEN IN LIGHT · HIDDEN IN SHADE',
    text: 'Weave through shade with Q. Turn sun-screens, tilt mirrors and pull shutters with E. Throw a pebble, a chime or a shade veil.' },
  { kind: 'warden', beat: 'Learn the round and cross while he faces away.' },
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
    serves: `ON DUTY IN ${heistsWith(c.kind)} OF ${CAMPAIGN.length} HEISTS`,
    text: `${k.rule[0].toUpperCase()}${k.rule.slice(1)}. ${c.beat}`,
  };
});

function drawCard(ctx, card, x, y, w, h, time) {
  const you = card.kind === 'weaver';
  drawPanel(ctx, x, y, w, h, you ? 'YOU' : 'THE WATCH');
  // Each figure stands in its own pool: lamplight for the watch, shade for the weaver.
  const fx = x + w / 2;
  const fy = y + 312;
  const pool = ctx.createRadialGradient(fx, fy, 4, fx, fy, 100);
  pool.addColorStop(0, you ? 'rgba(62, 224, 208, 0.28)' : 'rgba(255, 191, 77, 0.32)');
  pool.addColorStop(1, 'rgba(255, 191, 77, 0)');
  ctx.save();
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(fx, fy, 100, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(fx, fy - 43);
  ctx.scale(4.3, 4.3);
  const facing = Math.PI * 0.3;
  if (you) drawWeaverFigure(ctx, { pace: 'still' }, facing, false, time, COLORS.weave);
  else drawGuardFigure(ctx, { kind: card.kind, x: 0, moving: false }, facing, time);
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT.title;
  ctx.fillStyle = you ? COLORS.weave : COLORS.sun;
  ctx.fillText(card.name, x + w / 2, y + 372);
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(card.stat, x + w / 2, y + 400);
  if (card.serves) ctx.fillText(card.serves, x + w / 2, y + 416);
  ctx.font = FONT.ui;
  ctx.fillStyle = COLORS.text;
  let ly = y + 444;
  for (const line of wrapText(ctx, card.text, w - 28)) {
    ctx.fillText(line, x + w / 2, ly);
    ly += 18;
  }
  ctx.restore();
}

export function createWatchGuideScreen(app) {
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BACK', 510, 738, 260, 40)];
  return {
    update(dt, events) {
      state.time += dt;
      if (navigateButtons(state, buttons, events, app.input.mouse) === 0 || events.pressed.includes('Escape')) app.go('title');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, 'KNOW THE WATCH', 52, FONT.big, COLORS.sun);
      centerText(ctx, 'Four kinds of guard keep the rounds of Orrery. Each changes how you plan a route.', 96, FONT.ui, COLORS.text);
      GUIDE.forEach((card, i) => drawCard(ctx, card, 40 + i * 244, 120, 228, 568, state.time));
      centerText(ctx, 'Every kind is blinded by a mirror beam, and every kind hunts your last seen spot, then gives up.', 710, FONT.ui, COLORS.weave);
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
