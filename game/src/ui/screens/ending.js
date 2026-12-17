// The ending: every light-core returned, the eclipse over Orrery lifts. Shows the whole campaign's ranks.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { RANK_COLOR } from '../campaignPanel.js';

export function createEndingScreen(app) {
  const state = { focus: 0, time: 0 };
  const buttons = [makeButton('BACK TO THE TITLE', 510, 690)];
  return {
    update(dt, events) {
      state.time += dt;
      if (navigateButtons(state, buttons, events, app.input.mouse) === 0) app.go('title');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time * 3);
      centerText(ctx, 'THE ECLIPSE LIFTS', 110, FONT.huge, COLORS.sun);
      centerText(ctx, 'Every stolen light-core is home. Orrery wakes to a sky its wardens never owned.', 180, FONT.title, COLORS.text);
      const ghosts = CAMPAIGN.filter((l) => app.save.best[l.id]?.rank === 'GHOST').length;
      drawPanel(ctx, 390, 230, 500, 40 + CAMPAIGN.length * 40, 'THE CAMPAIGN');
      CAMPAIGN.forEach((l, i) => {
        const best = app.save.best[l.id];
        const y = 286 + i * 40;
        ctx.save();
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.text;
        ctx.fillText(`${i + 1}. ${l.name}`, 414, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = best ? RANK_COLOR[best.rank] : COLORS.textDim;
        ctx.fillText(best ? best.rank : '—', 860, y);
        ctx.restore();
      });
      centerText(ctx, `${ghosts} of ${CAMPAIGN.length} districts as a GHOST${ghosts === CAMPAIGN.length ? ' · a true shadow-weaver' : ' · go back and leave no trace'}`, 640, FONT.ui, COLORS.weave);
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
