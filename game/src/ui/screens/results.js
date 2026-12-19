// Results card after a mission: the map of the route you took with its key moments, then either
// extracted (rank, score, the numbers behind it) or caught (by whom, and a one-line lesson).
import { COLORS, FONT, drawPanel } from '../theme.js';
import { drawBackdrop, centerText, makeButton, drawButton, navigateButtons } from './menuKit.js';
import { CAMPAIGN } from '../../missions/campaign.js';
import { RANK_RULES, relicCount, clock } from '../../missions/scoring.js';
import { drawSeals } from '../seals.js';
import { RANK_COLOR } from '../campaignPanel.js';
import { drawRunMap } from '../../render/runMap.js';
import { SHIFTS } from '../../missions/watchShifts.js';

export function createResultsScreen(app, { index, shift = 0, outcome, stats, rank, score, caughtBy, newBest, runLog, seals = [] }) {
  const state = { focus: 0, time: 0 };
  const won = outcome === 'extracted';
  const last = index === CAMPAIGN.length - 1;
  const labels = won ? [last ? 'THE ECLIPSE' : 'NEXT MISSION', 'RETRY FOR A BETTER RANK', 'MISSION SELECT'] : ['TRY AGAIN', 'MISSION SELECT'];
  // The row is centred on the canvas whether it holds two buttons or three.
  const left = 640 - (labels.length * 290 - 20) / 2;
  const buttons = labels.map((l, i) => makeButton(l, left + i * 290, 680, 270));
  return {
    update(dt, events) {
      state.time += dt;
      for (const code of events.pressed) {
        if (code === 'ArrowRight') state.focus = Math.min(buttons.length - 1, state.focus + 1);
        if (code === 'ArrowLeft') state.focus = Math.max(0, state.focus - 1);
        if (code === 'KeyR') app.go('play', { index, shift });
      }
      const i = navigateButtons(state, buttons, events, app.input.mouse);
      if (i < 0) return;
      const choice = labels[i];
      if (choice === 'NEXT MISSION') app.go('briefing', { index: index + 1 });
      if (choice === 'THE ECLIPSE') app.go('ending');
      if (choice === 'RETRY FOR A BETTER RANK' || choice === 'TRY AGAIN') app.go('play', { index, shift });
      if (choice === 'MISSION SELECT') app.go('missionSelect');
    },
    draw(ctx) {
      drawBackdrop(ctx, state.time, false);
      const level = CAMPAIGN[index];
      centerText(ctx, `MISSION ${index + 1} · ${level.name.toUpperCase()} · ${SHIFTS[shift].name.toUpperCase()}`, 70, FONT.uiBold, COLORS.amber);
      // Left: the night's route. Right: the verdict and the numbers behind it.
      if (runLog) {
        drawPanel(ctx, 40, 100, 660, 498, 'YOUR ROUTE');
        drawRunMap(ctx, level, runLog, 56, 128, 628, 432);
      }
      const cx = 970;
      const say = (text, y, font, color) => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cx, y);
      };
      ctx.save();
      if (won) {
        say(newBest ? 'EXTRACTED · NEW BEST' : 'EXTRACTED', 120, FONT.title, COLORS.weave);
        say(rank, 176, FONT.huge, RANK_COLOR[rank]);
        say(RANK_RULES[rank], 220, FONT.ui, COLORS.text);
        drawSeals(ctx, seals, cx, 250, { labels: true, center: true });
      } else {
        say('CAUGHT', 180, FONT.huge, COLORS.alarm);
        say(`${caughtBy ?? 'A guard'} laid a hand on your cloak.`, 232, FONT.ui, COLORS.text);
        say('Run for shade, break their sight, then hide.', 254, FONT.ui, COLORS.textDim);
      }
      ctx.restore();
      const rows = [
        ['Time (par)', `${clock(stats.time)} (${clock(level.par)})`],
        ['Times spotted', String(stats.spotted)],
        ['Near misses', String(stats.nearMisses)],
        ['Star relics', `${stats.relics} / ${relicCount(level)}`],
        ['Screens · mirrors turned', `${stats.screensTurned} · ${stats.mirrorsTurned ?? 0}`],
        ['Weaves · guards lured by doubles', `${stats.weaves ?? 0} · ${stats.diversions ?? 0}`],
        ['Dazzles (guards blinded)', `${stats.dazzles ?? 0} (${stats.guardsDazzled ?? 0})`],
        ['Tools used', String(stats.toolsUsed)],
      ];
      if (won) rows.push(['Score', String(score)]);
      drawPanel(ctx, 730, 272, 480, 44 + rows.length * 34, 'THE NIGHT IN NUMBERS');
      ctx.save();
      ctx.textBaseline = 'middle';
      rows.forEach(([k, v], i) => {
        ctx.font = FONT.ui;
        ctx.fillStyle = COLORS.textDim;
        ctx.fillText(k, 756, 314 + i * 34);
        ctx.font = FONT.uiBold;
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'right';
        ctx.fillText(v, 1184, 314 + i * 34);
        ctx.textAlign = 'left';
      });
      ctx.restore();
      buttons.forEach((b, i) => drawButton(ctx, b, i === state.focus));
    },
  };
}
