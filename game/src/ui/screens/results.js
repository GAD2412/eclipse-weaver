// Results card after a mission: extracted (rank, score, the numbers behind it) or caught (by whom,
// and a one-line lesson), with retry and next.
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { RANK_RULES } from '../../missions/scoring.js';
import { RANK_COLOR } from '../campaignPanel.js';

export function createResultsScreen(app, { index, outcome, stats, rank, score, caughtBy, newBest }) {
  const state = { focus: 0, time: 0 };
  const won = outcome === 'extracted';
  const last = index === CAMPAIGN.length - 1;
  const labels = won ? [last ? 'THE ECLIPSE' : 'NEXT MISSION', 'RETRY FOR A BETTER RANK', 'MISSION SELECT'] : ['TRY AGAIN', 'MISSION SELECT'];
  const buttons = labels.map((l, i) => makeButton(l, 220 + i * 290, 680, 270));
  return {
    update(dt, events) {
      state.time += dt;
      for (const code of events.pressed) {
        if (code === 'ArrowRight') state.focus = Math.min(buttons.length - 1, state.focus + 1);
        if (code === 'ArrowLeft') state.focus = Math.max(0, state.focus - 1);
        if (code === 'KeyR') app.go('play', { index });
      }
      const i = navigateButtons(state, buttons, events, app.input.mouse);
      if (i < 0) return;
      const choice = labels[i];
      if (choice === 'NEXT MISSION') app.go('briefing', { index: index + 1 });
      if (choice === 'THE ECLIPSE') app.go('ending');
      if (choice === 'RETRY FOR A BETTER RANK' || choice === 'TRY AGAIN') app.go('play', { index });
      if (choice === 'MISSION SELECT') app.go('missionSelect');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time, false);
      const level = CAMPAIGN[index];
      centerText(ctx, `MISSION ${index + 1} · ${level.name.toUpperCase()}`, 70, FONT.uiBold, COLORS.amber);
      if (won) {
        centerText(ctx, 'EXTRACTED UNSEEN', 120, FONT.big, COLORS.weave);
        centerText(ctx, rank, 210, FONT.huge, RANK_COLOR[rank]);
        centerText(ctx, RANK_RULES[rank], 262, FONT.ui, COLORS.text);
        if (newBest) centerText(ctx, 'NEW BEST', 290, FONT.label, COLORS.sun);
      } else {
        centerText(ctx, 'CAUGHT', 140, FONT.huge, COLORS.alarm);
        centerText(ctx, `${caughtBy ?? 'A guard'} laid a hand on your cloak.`, 210, FONT.title, COLORS.text);
        centerText(ctx, 'Once they are hunting, run for shade and break their line of sight; then hide and let them search.', 250, FONT.ui, COLORS.textDim);
      }
      const t = Math.floor(stats.time);
      const rows = [
        ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`],
        ['Times spotted', String(stats.spotted)],
        ['Near misses', String(stats.nearMisses)],
        ['Star relics', `${stats.relics} / ${level.map.join('').split('r').length - 1}`],
        ['Screens · mirrors turned', `${stats.screensTurned} · ${stats.mirrorsTurned ?? 0}`],
        ['Weaves · guards dazzled', `${stats.weaves ?? 0} · ${stats.dazzles ?? 0}`],
        ['Tools used', String(stats.toolsUsed)],
      ];
      if (won) rows.push(['Score', String(score)]);
      drawPanel(ctx, 380, 320, 520, 44 + rows.length * 34, 'THE NIGHT IN NUMBERS');
      ctx.save();
      ctx.textBaseline = 'middle';
      rows.forEach(([k, v], i) => {
        ctx.font = FONT.ui;
        ctx.fillStyle = COLORS.textDim;
        ctx.fillText(k, 410, 362 + i * 34);
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'right';
        ctx.fillText(v, 870, 362 + i * 34);
        ctx.textAlign = 'left';
      });
      ctx.restore();
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
