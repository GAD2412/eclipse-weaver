// Palace security drawn large enough to read at a glance: barred bronze gates (with a tag saying
// what keys them), brass sun-eyes that blaze when a beam rests on them, wall levers, and the
// chapter prizes (staff pass, vault schematics, warden's seal) on their desks.
import { ITEM_LABEL } from '../missions/objectives.js';
import { gateSegment, gateMid } from '../world/devices/gate.js';

const FONT = '800 10px "Avenir Next", Arial, sans-serif';
const KEY_TAG = { 'crown-present': 'SEALED', pass: 'STAFF PASS', receiver: 'SUN-EYE', lever: 'LEVER' };

// The bars are drawn under the actors; with tags = true only the tags are drawn, over the actors, so a
// guard standing in front of a gate never hides what keys it.
export function drawGates(ctx, gates, time, tags = false) {
  gates.forEach((g, i) => {
    const len = Math.hypot(g.bx - g.ax, g.by - g.ay);
    const ux = (g.bx - g.ax) / len;
    const uy = (g.by - g.ay) / len;
    ctx.save();
    if (tags) drawGateTag(ctx, gates, g, i, len, time);
    else drawGateBars(ctx, g, ux, uy);
    ctx.restore();
  });
}

function drawGateBars(ctx, g, ux, uy) {
  // Rails at both posts.
  ctx.fillStyle = '#3b2a17';
  for (const [px, py] of [[g.ax, g.ay], [g.bx, g.by]]) ctx.fillRect(px - 6, py - 6, 12, 12);
  const seg = gateSegment(g);
  if (!seg) return;
  const n = Math.max(2, Math.round(Math.hypot(seg.bx - seg.ax, seg.by - seg.ay) / 8));
  ctx.strokeStyle = '#1b130a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(seg.ax, seg.ay);
  ctx.lineTo(seg.bx, seg.by);
  ctx.stroke();
  ctx.strokeStyle = g.wantOpen ? '#ffd77a' : '#c98f3a';
  ctx.lineWidth = 3;
  for (let i = 0; i <= n; i++) {
    const x = seg.ax + (seg.bx - seg.ax) * (i / n);
    const y = seg.ay + (seg.by - seg.ay) * (i / n);
    ctx.beginPath();
    ctx.moveTo(x - uy * 7, y + ux * 7);
    ctx.lineTo(x + uy * 7, y - ux * 7);
    ctx.stroke();
  }
}

function drawGateTag(ctx, gates, g, i, len, time) {
  const mid = gateMid(g);
  // One tag for a pair of neighbouring gates on the same key, so labels never pile up.
  const twin = gates.slice(0, i).some((o) => o.opens === g.opens && Math.hypot(gateMid(o).x - mid.x, gateMid(o).y - mid.y) < 4 * 32);
  if (twin) return;
  const kind = g.opens.split(':')[0];
  const moving = g.open > 0 && g.open < 1;
  const text = g.open >= 1 ? 'GATE OPEN' : moving ? (g.wantOpen ? 'GATE OPENING' : 'GATE CLOSING') : `GATE · ${KEY_TAG[kind]}`;
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 10;
  const ty = mid.y - len / 2 - 12;
  ctx.globalAlpha = moving ? 0.75 + 0.25 * Math.sin(time * 10) : 0.92;
  ctx.fillStyle = g.open >= 1 ? '#0f3e3a' : '#2a1a0c';
  ctx.fillRect(mid.x - w / 2, ty - 7, w, 14);
  ctx.fillStyle = g.open >= 1 ? '#3ee0d0' : '#ffd77a';
  ctx.fillText(text, mid.x, ty);
}

export function drawReceivers(ctx, receivers, time) {
  for (const r of receivers) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.fillStyle = '#4a3418';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = r.lit ? '#fff3c4' : '#b07a2c';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (r.lit) {
      ctx.shadowColor = '#ffbf4d';
      ctx.shadowBlur = 24;
    }
    // The eye: an almond of brass with a lens that glows when the beam is on it.
    ctx.fillStyle = r.lit ? '#fffbe6' : '#2a2236';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = r.lit ? '#ff9b3d' : '#6c5a3a';
    ctx.beginPath();
    ctx.arc(0, 0, r.lit ? 3.5 + Math.sin(time * 8) * 0.6 : 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawLevers(ctx, levers) {
  for (const l of levers) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.fillStyle = '#3b2a17';
    ctx.fillRect(-9, -9, 18, 18);
    ctx.strokeStyle = '#c98f3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-9, -9, 18, 18);
    ctx.rotate(l.on ? 0.7 : -0.7);
    ctx.strokeStyle = '#e8d3a0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -13);
    ctx.stroke();
    ctx.fillStyle = l.on ? '#3ee0d0' : '#ff6a4a';
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawItems(ctx, items, time) {
  for (const it of items) {
    if (it.taken) continue;
    const bob = Math.sin(time * 3 + it.x) * 1.5;
    ctx.save();
    ctx.translate(it.x, it.y + bob);
    ctx.font = '800 15px Arial';
    ctx.textAlign = 'center';
    const label = ITEM_LABEL[it.kind].toUpperCase();
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = '#ffdf84';
    ctx.fillRect(-w / 2, 18, w, 21);
    ctx.fillStyle = '#23142e';
    ctx.fillText(label, 0, 34);
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 14;
    if (it.kind === 'crown') {
      ctx.fillStyle = '#ffce48';
      ctx.strokeStyle = '#522146';
      ctx.lineWidth = 3;
      const crown = new Path2D('M-16 -10 L-7 -3 L0 -18 L7 -3 L16 -10 L12 10 H-12 Z');
      ctx.stroke(crown);
      ctx.fill(crown);
      ctx.fillStyle = '#d82255';
      ctx.fillRect(-3, -3, 6, 8);
    } else if (it.kind === 'pass') {
      ctx.fillStyle = '#f3e6c4';
      ctx.fillRect(-9, -6, 18, 12);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7a2a3a';
      ctx.fillRect(-9, -6, 18, 4);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(-3, 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === 'schematics') {
      ctx.fillStyle = '#2f5fa8';
      ctx.fillRect(-10, -7, 20, 14);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#cfe3ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(-7, -4, 14, 8);
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    } else if (it.kind === 'lens') {
      ctx.fillStyle = '#bffcf6';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-2, -2, 4, Math.PI, Math.PI * 1.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#b8282f';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffd77a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
