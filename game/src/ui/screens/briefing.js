// Mission briefing: where you are going, what to take, who is on watch and how each kind behaves.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { GUARD_KINDS } from '../../ai/guardKinds.js';
import { drawLevelThumbnail } from '../../render/levelThumbnail.js';
import { SHIFTS, levelOnShift, watchesFor, watchKey } from '../../missions/watchShifts.js';
import { RANK_COLOR } from '../campaignPanel.js';

export function createBriefingScreen(app, { index, shift = 0 }) {
  const base = CAMPAIGN[index];
  const watches = watchesFor(base);
  const state = { focus: 0, time: 0, shift: watches.includes(shift) ? shift : 0 };
  const buttons = [makeButton('BEGIN THE MISSION', 380, 712), makeButton('BACK', 660, 712, 240)];
  // One button per watch this heist offers: 1-4 or a click picks it.
  const watchButtons = watches.map((w, k) => makeButton(SHIFTS[w].name.toUpperCase(), 140 + k * 252, 676, 240, 28));
  let level = levelOnShift(base, state.shift);
  let kinds = [...new Set(level.guards.map((g) => g.kind))];
  const pick = (w) => {
    state.shift = w;
    level = levelOnShift(base, w);
    kinds = [...new Set(level.guards.map((g) => g.kind))];
  };
  return {
    update(dt, events) {
      state.time += dt;
      for (const code of events.pressed) {
        if (code === 'ArrowRight') state.focus = 1;
        if (code === 'ArrowLeft') state.focus = 0;
        if (code === 'Escape') app.go('missionSelect');
        const d = /^Digit([1-4])$/.exec(code);
        if (d && watches[d[1] - 1] != null) pick(watches[d[1] - 1]);
      }
      for (const c of events.clicks) {
        const k = watchButtons.findIndex((b) => c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h);
        if (k >= 0) pick(watches[k]);
      }
      const i = navigateButtons(state, buttons, events, app.input.mouse);
      if (i === 0) app.go('play', { index, shift: state.shift });
      if (i === 1) app.go('missionSelect');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, `MISSION ${index + 1} OF ${CAMPAIGN.length} · ${level.district.toUpperCase()} · ${SHIFTS[state.shift].name.toUpperCase()}`, 60, FONT.uiBold, COLORS.amber);
      centerText(ctx, level.name, 108, FONT.big, COLORS.sun);
      drawPanel(ctx, 140, 150, 500, 490, 'THE JOB');
      ctx.save();
      ctx.font = FONT.ui;
      ctx.fillStyle = COLORS.text;
      let y = 192;
      for (const line of wrapText(ctx, level.brief, 460)) {
        ctx.fillText(line, 160, y);
        y += 20;
      }
      y += 16;
      ctx.fillStyle = COLORS.weave;
      ctx.font = FONT.uiBold;
      ctx.fillText(`Objective: ${level.objective}`, 160, y);
      ctx.fillStyle = COLORS.sun;
      ctx.fillText(`New here: ${level.teaches}`, 160, y + 26);
      ctx.fillStyle = COLORS.textDim;
      ctx.font = FONT.ui;
      const tools = Object.entries(level.tools ?? {}).filter(([, n]) => n > 0).map(([k, n]) => `${k} ×${n}`).join(' · ');
      ctx.fillText(`Tools: ${tools || 'none'} · weave threads ×${level.weave ?? 2}`, 160, y + 52);
      ctx.restore();
      drawLevelThumbnail(ctx, level, 160, y + 72, 460, 560 - y);

      drawPanel(ctx, 660, 150, 480, 490, `ON WATCH · ${level.guards.length} GUARDS`);
      ctx.save();
      y = 194;
      for (const k of kinds) {
        const def = GUARD_KINDS[k];
        const names = level.guards.filter((g) => g.kind === k).map((g) => g.name).join(', ');
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.amber;
        ctx.fillText(`${def.title.toUpperCase()} · ${names}`, 680, y);
        ctx.font = FONT.ui;
        ctx.fillStyle = COLORS.text;
        for (const line of wrapText(ctx, def.rule, 440)) {
          y += 19;
          ctx.fillText(line, 680, y);
        }
        y += 32;
      }
      ctx.restore();
      drawControls(ctx, 680, Math.max(440, y));
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
      drawWatches(ctx, watchButtons, watches, state.shift, base, app.save);
    },
  };
}

const CONTROLS = [
  ['WASD', 'move'],
  ['Shift', 'sneak, quiet'],
  ['Space', 'sprint, loud'],
  ['E', 'screen · mirror · shutter · hide'],
  ['Q', 'weave into shade · right-click cancels'],
  ['1 2 3 + click', 'throw a tool'],
  ['Tab · C', 'patrol routes · wrap the stolen sun'],
];

function drawControls(ctx, x, y) {
  ctx.save();
  ctx.font = FONT.label;
  ctx.fillStyle = COLORS.amber;
  ctx.fillText('CONTROLS', x, y);
  CONTROLS.forEach(([k, v], i) => {
    const ry = y + 26 + i * 26;
    ctx.font = FONT.uiBold;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(k, x, ry);
    ctx.font = FONT.ui;
    ctx.fillStyle = COLORS.textDim;
    ctx.fillText(v, x + 130, ry);
  });
  ctx.restore();
}

// The watch picker under the panels: each watch's name, its rule, and your best rank on it.
function drawWatches(ctx, buttons, watches, current, base, save) {
  ctx.save();
  buttons.forEach((b, k) => {
    const w = watches[k];
    const on = w === current;
    ctx.fillStyle = on ? 'rgba(255, 215, 122, 0.18)' : 'rgba(20, 16, 40, 0.7)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = on ? COLORS.sun : COLORS.textDim;
    ctx.lineWidth = on ? 2 : 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.font = FONT.uiBold;
    ctx.fillStyle = on ? COLORS.sun : COLORS.text;
    ctx.textBaseline = 'middle';
    ctx.fillText(`${k + 1} · ${b.label}`, b.x + 10, b.y + b.h / 2);
    const best = save.best[watchKey(base, w)];
    if (best) {
      ctx.textAlign = 'right';
      ctx.fillStyle = RANK_COLOR[best.rank] ?? COLORS.text;
      ctx.fillText(best.rank, b.x + b.w - 10, b.y + b.h / 2);
      ctx.textAlign = 'left';
    }
  });
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = COLORS.weave;
  ctx.fillText(`Watch: ${SHIFTS[current].rule}`, buttons[0].x, buttons[0].y - 10);
  ctx.restore();
}
