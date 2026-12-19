// Title screen: the game's name over the turning orrery, and the way in.
import { VIEW_W } from '../../render/layout.js';
import { COLORS, FONT } from '../theme.js';
import { drawBackdrop, centerText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';

export function createTitleScreen(app) {
  const state = { focus: 0, time: 0 };
  const cx = VIEW_W / 2 - 130;
  const buttons = [makeButton('CONTINUE THE CAMPAIGN', cx, 470), makeButton('CHOOSE A MISSION', cx, 526), makeButton('HOW TO PLAY', cx, 582), makeButton('KNOW THE WATCH', cx, 638)];
  return {
    update(dt, events) {
      state.time += dt;
      const i = navigateButtons(state, buttons, events, app.input.mouse);
      if (i === 0) app.go('briefing', { index: Math.min(app.save.unlocked, CAMPAIGN.length) - 1 });
      if (i === 1) app.go('missionSelect');
      if (i === 2) app.go('howTo');
      if (i === 3) app.go('watchGuide');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time);
      centerText(ctx, 'ECLIPSE WEAVER', 150, FONT.huge, COLORS.sun);
      centerText(ctx, 'A stealth game of moving shadows in the brass city of Orrery', 210, FONT.title, COLORS.text);
      centerText(ctx, `Turn the sun-screens. Steal back the light. ${CAMPAIGN.length} districts, every guard has a pattern to learn.`, 400, FONT.ui, COLORS.textDim);
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
      centerText(ctx, '↑ ↓ choose · Enter confirm · or click', 712, FONT.uiSmall, COLORS.textDim);
    },
  };
}
