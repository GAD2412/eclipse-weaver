// The mission bar on top (mission, objective, the alarm ladder with its meter and recovery hint,
// clock, relics) and the toolbelt along the bottom (tools, keys, and the context prompt for E).
import { VIEW_W, FIELD_X, FIELD_W, BOTTOM_Y } from '../render/layout.js';
import { COLORS, FONT, drawPanel, drawMeter } from './theme.js';
import { objectiveText, relicsTaken } from '../missions/objectives.js';
import { TOOLS } from '../tools/toolbelt.js';
import { clock, SEALS } from '../missions/scoring.js';
import { SHIFTS, watchCount } from '../missions/watchShifts.js';
import { CAMPAIGN } from '../missions/campaign.js';

export function alarmSummary(m) {
  let max = 0;
  let worst = 'patrol';
  const order = ['patrol', 'return', 'suspicious', 'investigate', 'search', 'alert'];
  for (const g of m.guards) {
    max = Math.max(max, g.suspicion);
    if (order.indexOf(g.state) > order.indexOf(worst)) worst = g.state;
  }
  if (worst === 'alert') return { level: 3, label: 'ALARM · YOU ARE HUNTED', color: COLORS.alarm, value: 1, hint: 'Break line of sight, then hide: they search your LAST SEEN spot' };
  if (worst === 'search' || worst === 'investigate') return { level: 2, label: 'SEARCHING', color: COLORS.warn, value: max, hint: 'Stay out of their cones until they give up' };
  if (worst === 'suspicious') return { level: 1, label: 'SUSPICIOUS', color: '#ffd04a', value: max, hint: 'Step into shade or out of the cone to recover' };
  return { level: 0, label: 'CALM', color: COLORS.calm, value: max, hint: 'Shade hides you · up close, nothing does' };
}

const LADDER = ['CALM', 'SUSPICIOUS', 'SEARCHING', 'HUNTED'];

/** The alarm ladder: every step written out, the one you are on lit in its colour. */
function drawAlarmLadder(ctx, x, y, a) {
  ctx.font = FONT.label;
  LADDER.forEach((step, i) => {
    const on = i === a.level;
    ctx.fillStyle = on ? a.color : 'rgba(191, 174, 138, 0.45)';
    ctx.fillText(step, x, y);
    x += ctx.measureText(step).width + 6;
    if (i < LADDER.length - 1) {
      ctx.fillStyle = 'rgba(191, 174, 138, 0.45)';
      ctx.fillText('›', x, y);
      x += 12;
    }
  });
}

export function drawTopBar(ctx, m, missionNo, missionCount, shift = 0) {
  drawPanel(ctx, FIELD_X, 4, VIEW_W - 16, 42);
  ctx.save();
  ctx.textBaseline = 'middle';
  // Mission badge.
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.arc(FIELD_X + 24, 25, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = FONT.uiBold;
  ctx.textAlign = 'center';
  ctx.fillText(String(missionNo), FIELD_X + 24, 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.text;
  ctx.font = FONT.title;
  ctx.fillText(m.level.name, FIELD_X + 46, 19);
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(fitText(ctx, `MISSION ${missionNo}/${missionCount} · ${SHIFTS[shift].name.toUpperCase()}  ▸ ${objectiveText(m.objectives, m.level)}`, 455), FIELD_X + 46, 36);

  // Alarm meter.
  const a = alarmSummary(m);
  const ax = 520;
  drawAlarmLadder(ctx, ax, 16, a);
  drawMeter(ctx, ax, 24, 250, 8, a.value, a.color);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = FONT.uiSmall;
  ctx.fillText(a.hint, ax, 39);
  ctx.fillText(`${Math.round(a.value * 100)}%`, ax + 256, 28);

  // Clock, relics, spotted.
  const rx = 840;
  ctx.font = FONT.uiBold;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(clock(m.time), rx, 25);
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = m.time > m.level.par ? COLORS.textDim : COLORS.sun;
  ctx.fillText(m.time > m.level.par ? 'past par' : `par ${clock(m.level.par)}`, rx, 39);
  ctx.font = FONT.uiBold;
  ctx.fillStyle = COLORS.sun;
  ctx.fillText(`★ ${relicsTaken(m.objectives)}/${m.objectives.relics.length}`, rx + 62, 25);
  ctx.fillStyle = m.stats.spotted ? COLORS.alarm : COLORS.calm;
  ctx.fillText(`SPOTTED ${m.stats.spotted}`, rx + 120, 25);
  ctx.fillStyle = COLORS.weave;
  ctx.fillText(`NEAR MISS ${m.stats.nearMisses}`, rx + 230, 25);
  ctx.restore();
}

/** Cut text with an ellipsis so it fits the given width. */
function fitText(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t}…`;
}

// What the whole campaign holds, counted from the level data itself.
const WATCHES = watchCount(CAMPAIGN);
const GUARDS = CAMPAIGN.flatMap((l) => l.guards);
const CAMPAIGN_FACTS = `${CAMPAIGN.length} HEISTS · ${WATCHES} WATCHES · ${GUARDS.length} GUARDS OF ${new Set(GUARDS.map((g) => g.kind)).size} KINDS · ${WATCHES * SEALS.length} MASTERY SEALS`;

export function drawToolbelt(ctx, m) {
  const y = BOTTOM_Y;
  drawPanel(ctx, FIELD_X, y, FIELD_W, 36);
  ctx.save();
  ctx.textBaseline = 'middle';
  let x = FIELD_X + 8;
  for (const [name, t] of Object.entries(TOOLS)) {
    const count = m.tools.counts[name] ?? 0;
    const sel = m.tools.selected === name;
    ctx.fillStyle = sel ? 'rgba(62, 224, 208, 0.22)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y + 5, 150, 26);
    ctx.strokeStyle = sel ? COLORS.weave : COLORS.panelEdgeDim;
    ctx.strokeRect(x + 0.5, y + 5.5, 149, 25);
    ctx.font = FONT.label;
    ctx.fillStyle = COLORS.amber;
    ctx.fillText(t.key, x + 8, y + 18);
    ctx.font = FONT.ui;
    ctx.fillStyle = count > 0 ? COLORS.text : COLORS.textDim;
    ctx.fillText(t.name, x + 22, y + 18);
    ctx.fillStyle = count > 0 ? COLORS.weave : COLORS.textDim;
    ctx.fillText(`×${count}`, x + 124, y + 18);
    x += 158;
  }
  ctx.font = FONT.uiSmall;
  ctx.fillStyle = m.prompt ? COLORS.weave : COLORS.textDim;
  const text = m.prompt ?? `${TOOLS[m.tools.selected].hint} · click to throw · Esc: pause & controls`;
  ctx.fillText(text, x + 6, y + 13);
  ctx.font = FONT.label;
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(CAMPAIGN_FACTS, x + 6, y + 27);
  ctx.restore();
}
