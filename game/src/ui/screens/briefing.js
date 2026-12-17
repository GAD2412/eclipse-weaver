// Mission briefing: where you are going, what to take, who is on watch and how each kind behaves.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { GUARD_KINDS } from '../../ai/guardKinds.js';
import { drawLevelThumbnail } from '../../render/levelThumbnail.js';

export function createBriefingScreen(app, { index }) {
  const level = CAMPAIGN[index];
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BEGIN THE MISSION', 380, 700), makeButton('BACK', 660, 700, 240)];
  const kinds = [...new Set(level.guards.map((g) => g.kind))];
  return {
    update(dt, events) {
      state.time += dt;
      for (const code of events.pressed) {
        if (code === 'ArrowRight') state.focus = 1;
        if (code === 'ArrowLeft') state.focus = 0;
        if (code === 'Escape') app.go('missionSelect');
      }
      const i = navigateButtons(state, buttons, events, app.input.mouse);
      if (i === 0) app.go('play', { index });
      if (i === 1) app.go('missionSelect');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, `MISSION ${index + 1} OF ${CAMPAIGN.length} · ${level.district.toUpperCase()}`, 60, FONT.uiBold, COLORS.amber);
      centerText(ctx, level.name, 108, FONT.big, COLORS.sun);
      drawPanel(ctx, 140, 150, 500, 520, 'THE JOB');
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
      drawLevelThumbnail(ctx, level, 160, y + 72, 460, 590 - y);

      drawPanel(ctx, 660, 150, 480, 520, `ON WATCH · ${level.guards.length} GUARDS`);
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
      drawControls(ctx, 680, Math.max(470, y));
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}

const CONTROLS = [
  ['WASD', 'move'],
  ['Shift', 'sneak, quiet'],
  ['Space', 'sprint, loud'],
  ['E', 'screen · mirror · shutter · hide'],
  ['Q', 'hold, release: weave into shade'],
  ['1 2 3 + click', 'throw a tool'],
  ['Tab', 'patrol routes'],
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
