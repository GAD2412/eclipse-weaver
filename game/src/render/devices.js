// Bronze sun-screens, heliograph mirrors, shutters, sun-lamp fixtures and the humming orrery
// machines. A screen or mirror hub glows turquoise when the weaver stands close enough to turn it.
import { sunScreenSegment } from '../world/devices/sunScreen.js';
import { COLORS } from '../ui/theme.js';
import { MASK_RADIUS } from '../perception/hearing.js';

export function drawScreens(ctx, screens, player) {
  for (const s of screens) {
    const seg = sunScreenSegment(s);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2a1a08';
    ctx.lineWidth = 11;
    line(ctx, seg);
    ctx.strokeStyle = s.turning ? '#f0b54a' : '#c98a2e';
    ctx.lineWidth = 7;
    line(ctx, seg);
    ctx.fillStyle = '#ffe3a1';
    const n = Math.floor(s.length / 14);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      ctx.beginPath();
      ctx.arc(seg.ax + (seg.bx - seg.ax) * t, seg.ay + (seg.by - seg.ay) * t, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    const near = Math.hypot(player.x - s.x, player.y - s.y) < 46;
    drawGear(ctx, s.x, s.y, 9, s.angle * 3, near ? COLORS.weave : '#d9a441');
    if (s.turning) {
      ctx.fillStyle = 'rgba(255, 210, 120, 0.9)';
      for (let i = 0; i < 4; i++) {
        const a = Math.random() * Math.PI * 2;
        ctx.fillRect(s.x + Math.cos(a) * 12, s.y + Math.sin(a) * 12, 2, 2);
      }
    }
    ctx.restore();
  }
}

/** Heliograph mirrors: a bronze stand with a silvered disc facing along its beam. */
export function drawMirrors(ctx, mirrors, player, time) {
  for (const h of mirrors) {
    const near = Math.hypot(player.x - h.x, player.y - h.y) < 46;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.fillStyle = '#2a1a08';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    drawGear(ctx, 0, 0, 11, h.angle * 2, near ? COLORS.weave : '#d9a441');
    ctx.rotate(h.angle);
    ctx.fillStyle = '#2a1a08';
    ctx.fillRect(2, -10, 7, 20);
    const g = ctx.createLinearGradient(4, -9, 9, 9);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5 + 0.3 * Math.sin(time * 2), '#cfe8ff');
    g.addColorStop(1, '#8fa9c9');
    ctx.fillStyle = g;
    ctx.fillRect(4, -8, 4, 16);
    ctx.restore();
  }
}

export function drawShutters(ctx, shutters) {
  for (const s of shutters) {
    ctx.save();
    ctx.strokeStyle = 'rgba(40, 26, 8, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    line(ctx, s);
    ctx.setLineDash([]);
    if (s.closed > 0.02) {
      const seg = { ax: s.ax, ay: s.ay, bx: s.ax + (s.bx - s.ax) * s.closed, by: s.ay + (s.by - s.ay) * s.closed };
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#2a1a08';
      ctx.lineWidth = 10;
      line(ctx, seg);
      ctx.strokeStyle = '#a8742a';
      ctx.lineWidth = 6;
      ctx.setLineDash([5, 2]);
      line(ctx, seg);
      ctx.setLineDash([]);
    }
    drawGear(ctx, (s.ax + s.bx) / 2, (s.ay + s.by) / 2, 5, s.closed * 6, '#d9a441');
    ctx.restore();
  }
}

export function drawLampFixtures(ctx, lamps, time, palette) {
  for (const l of lamps) {
    ctx.save();
    ctx.translate(l.x, l.y);
    if (l.kind === 'beam') {
      ctx.rotate(l.dir);
      ctx.fillStyle = '#5b4524';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = '#ffd77a';
      ctx.fillRect(4, -6, 10, 12);
    } else if (!l.dead && palette === 'sandstone') {
      drawChandelier(ctx, time);
    } else if (!l.dead && palette === 'foundry') {
      drawFurnaceMouth(ctx, time);
    } else if (l.dead) {
      ctx.strokeStyle = '#5b4524';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#2a2236';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.rotate(time * 0.3);
      ctx.strokeStyle = '#ffd77a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff3c4';
      ctx.shadowColor = '#ffbf4d';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawMachines(ctx, machines, time, palette) {
  if (palette === 'observatory') drawSunGlow(ctx, machines, time);
  for (const m of machines) {
    // Under the observatory dome the machines are the great orrery itself (drawn as a landmark).
    if (palette !== 'observatory') drawGear(ctx, m.x, m.y, 11, time * 1.5, '#d9a441');
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 122, 0.16)';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(m.x, m.y, MASK_RADIUS * (0.92 + 0.08 * Math.sin(time * 3)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawGear(ctx, x, y, r, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  const teeth = 8;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.72;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function line(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(s.ax, s.ay);
  ctx.lineTo(s.bx, s.by);
  ctx.stroke();
}

// The ballroom's lamps hang as crystal chandeliers; the foundry's glow from furnace mouths.
function drawChandelier(ctx, time) {
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + time * 0.2;
    ctx.fillStyle = i % 2 ? '#fffbe6' : '#bfe8ff';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.shadowColor = '#ffbf4d';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawFurnaceMouth(ctx, time) {
  ctx.fillStyle = '#2c1817';
  ctx.fillRect(-14, -14, 28, 28);
  ctx.fillStyle = `rgb(255, ${150 + Math.round(40 * Math.sin(time * 5))}, 60)`;
  ctx.shadowColor = '#ff7a2a';
  ctx.shadowBlur = 20;
  ctx.fillRect(-10, -8, 20, 16);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#2c1817';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, -8);
    ctx.lineTo(i, 8);
    ctx.stroke();
  }
}

/** The artificial sun burns through the dark: a glow on its own four tiles, above the shade. */
function drawSunGlow(ctx, machines, time) {
  machines.forEach((m, i) => {
    const near = machines.filter((n) => Math.abs(n.x - m.x) <= 32 && Math.abs(n.y - m.y) <= 32);
    if (near.length < 4 || machines.indexOf(near[0]) !== i) return;
    const cx = near.reduce((s, n) => s + n.x, 0) / near.length;
    const cy = near.reduce((s, n) => s + n.y, 0) / near.length;
    const r = 30 + 2 * Math.sin(time * 2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255, 240, 190, 0.85)');
    g.addColorStop(0.35, 'rgba(255, 190, 90, 0.45)');
    g.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}
