// Mission select: the districts of Orrery as cards, locked until the one before is cleared,
// each showing its new idea and your best rank.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, wrapText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { drawLevelThumbnail } from '../../render/levelThumbnail.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { RANK_COLOR } from '../campaignPanel.js';
import { relicCount, clock } from '../../missions/scoring.js';
import { drawSeals } from '../seals.js';
import { watchesFor } from '../../missions/watchShifts.js';

export function createMissionSelectScreen(app) {
  const state = { focus: Math.min(app.save.unlocked, CAMPAIGN.length) - 1, time: 0 };
  const cols = 4;
  const cards = CAMPAIGN.map((l, i) => makeButton(l.name, 40 + (i % cols) * 304 + (Math.floor(i / cols) === 1 ? 152 : 0), 125 + Math.floor(i / cols) * 285, 288, 270));
  const back = makeButton('BACK', 510, 726, 260, 40);
  return {
    update(dt, events) {
      state.time += dt;
      for (const code of events.pressed) {
        if (code === 'ArrowRight' || code === 'KeyD') state.focus = Math.min(CAMPAIGN.length - 1, state.focus + 1);
        if (code === 'ArrowLeft' || code === 'KeyA') state.focus = Math.max(0, state.focus - 1);
        if (code === 'Escape') app.go('title');
      }
      const all = cards.concat(back);
      const i = navigateButtons(state, all, events, app.input.mouse);
      if (i === cards.length) app.go('title');
      else if (i >= 0 && i < app.save.unlocked) app.go('briefing', { index: i });
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, 'THE DISTRICTS OF ORRERY', 80, FONT.big, COLORS.sun);
      CAMPAIGN.forEach((l, i) => {
        const c = cards[i];
        const locked = i >= app.save.unlocked;
        const best = app.save.best[l.id];
        drawPanel(ctx, c.x, c.y, c.w, c.h, `MISSION ${i + 1} · ${l.district.toUpperCase()}`);
        ctx.save();
        if (i === state.focus) {
          ctx.strokeStyle = COLORS.sun;
          ctx.lineWidth = 3;
          ctx.strokeRect(c.x - 3, c.y - 3, c.w + 6, c.h + 6);
        }
        ctx.font = FONT.title;
        ctx.fillStyle = locked ? COLORS.textDim : COLORS.text;
        ctx.fillText(l.name, c.x + 14, c.y + 50);
        ctx.font = FONT.uiSmall;
        ctx.fillStyle = locked ? COLORS.textDim : COLORS.weave;
        const lines = locked ? ['LOCKED · clear the mission before this one'] : wrapText(ctx, `New: ${l.teaches}`, 260).slice(0, 2);
        lines.forEach((line, k) => ctx.fillText(line, c.x + 14, c.y + 74 + k * 16));
        drawLevelThumbnail(ctx, l, c.x + 14, c.y + 112, 176, 121);
        if (locked) {
          ctx.fillStyle = 'rgba(18, 15, 38, 0.6)';
          ctx.fillRect(c.x + 14, c.y + 112, 176, 121);
        }
        ctx.fillStyle = COLORS.textDim;
        ctx.fillText(`${l.guards.length} guards`, c.x + 200, c.y + 124);
        ctx.fillText(`${relicCount(l)} relics`, c.x + 200, c.y + 142);
        ctx.fillText(`par ${clock(l.par)}`, c.x + 200, c.y + 160);
        ctx.fillText(`${watchesFor(l).length} watches`, c.x + 200, c.y + 106);
        if (best) {
          ctx.font = FONT.uiBold;
          ctx.fillStyle = RANK_COLOR[best.rank];
          ctx.fillText(best.rank, c.x + 200, c.y + 186);
          ctx.font = FONT.uiSmall;
          ctx.fillText(`${best.score} pts`, c.x + 200, c.y + 204);
        }
        if (!locked) drawSeals(ctx, best?.seals ?? [], c.x + 200, c.y + 226, { size: 7, gap: 6 });
        ctx.restore();
      });
      drawButton(ctx, back, state.focus === cards.length);
    },
  };
}
