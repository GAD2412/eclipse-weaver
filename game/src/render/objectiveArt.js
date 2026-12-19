// Light-cores, star-relics and the exit gate: the things you came for and the way out.
import { exitOpen } from '../missions/objectives.js';
import { COLORS } from '../ui/theme.js';

export function drawObjectives(ctx, obj, time) {
  for (const c of obj.cores) {
    if (c.taken) continue;
    const pulse = 1 + Math.sin(time * 4) * 0.12;
    ctx.save();
    ctx.shadowColor = '#bffcf6';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#e9fffb';
    ctx.beginPath();
    ctx.arc(c.x, c.y, 7 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 12, 5, time, 0, Math.PI * 2);
    ctx.ellipse(c.x, c.y, 12, 5, time + Math.PI / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const r of obj.relics) {
    if (r.taken) continue;
    drawStar(ctx, r.x, r.y, 8, 4, time);
  }
  const open = exitOpen(obj);
  for (const e of obj.exits) {
    ctx.save();
    ctx.fillStyle = open ? 'rgba(62, 224, 208, 0.35)' : 'rgba(255, 74, 74, 0.25)';
    ctx.fillRect(e.x - 16, e.y - 16, 32, 32);
    ctx.strokeStyle = open ? COLORS.weave : COLORS.alarm;
    ctx.lineWidth = 2;
    ctx.strokeRect(e.x - 15, e.y - 15, 30, 30);
    if (!open) {
      for (let i = -10; i <= 10; i += 7) {
        ctx.beginPath();
        ctx.moveTo(e.x + i, e.y - 14);
        ctx.lineTo(e.x + i, e.y + 14);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (obj.exits.length) {
    const ex = obj.exits.reduce((a, e) => a + e.x, 0) / obj.exits.length;
    const ey = obj.exits.reduce((a, e) => a + e.y, 0) / obj.exits.length;
    ctx.save();
    ctx.font = '800 16px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    const text = open ? 'EXIT · OPEN' : 'EXIT · LOCKED';
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = open ? '#0f3e3a' : '#4a1414';
    ctx.fillRect(ex - w / 2, ey - 40, w, 24);
    ctx.fillStyle = open ? COLORS.weave : '#ffb0b0';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ex, ey - 27);
    ctx.restore();
  }
}

function drawStar(ctx, x, y, r, inner, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.8);
  ctx.shadowColor = '#ffd77a';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd77a';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : inner;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
