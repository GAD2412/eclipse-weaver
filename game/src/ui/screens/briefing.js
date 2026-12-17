// Mission briefing: where you are going, what to take, who is on watch and how each kind behaves.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { GUARD_KINDS } from '../../ai/guardKinds.js';

export function createBriefingScreen(app, { index }) {
  const level = CAMPAIGN[index];
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BEGIN THE MISSION', 380, 690), makeButton('BACK', 660, 690, 240)];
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
      drawPanel(ctx, 140, 150, 500, 330, 'THE JOB');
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
      ctx.fillText(`Tools: ${tools || 'none'}`, 160, y + 52);
      ctx.restore();

      drawPanel(ctx, 660, 150, 480, 330, `ON WATCH · ${level.guards.length} GUARDS`);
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
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
