// Draws light and shade from the same polygons the simulation uses: an indigo shade veil over the
// level with every lamp's visibility polygon and every mirror beam cut out of it, then a warm glow
// where the light falls.
import { lightPolygon } from '../lighting/shadowCache.js';
import { BEAM } from '../world/devices/heliostat.js';

const SHADE = 'rgba(18, 14, 56, 0.46)';

export function createLightLayer(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function tracePolygon(ctx, poly) {
  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
  ctx.closePath();
}

function radial(ctx, light, inner, outer, a0, a1) {
  const g = ctx.createRadialGradient(light.x, light.y, light.radius * inner, light.x, light.y, light.radius * outer);
  g.addColorStop(0, a0);
  g.addColorStop(1, a1);
  return g;
}

/** Shade the field, cut the lit polygons out, then add the glow on the main context. */
export function drawLighting(ctx, layer, m, lights, veils) {
  const s = layer.ctx;
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
  s.fillStyle = m.level.palette === 'gardens' ? 'rgba(38, 37, 108, 0.52)' : SHADE;
  s.fillRect(0, 0, layer.canvas.width, layer.canvas.height);

  const polys = lights.map((l) => ({ l, poly: lightPolygon(m.shadowCache, l, m.occluders) }));
  s.globalCompositeOperation = 'destination-out';
  for (const { l, poly } of polys) {
    if (poly.length < 3) continue;
    tracePolygon(s, poly);
    s.fillStyle = radial(s, l, 0.45, 1, `rgba(0,0,0,${Math.min(1, l.intensity)})`, 'rgba(0,0,0,0)');
    s.fill();
  }
  s.lineCap = 'round';
  for (const b of m.beams) {
    s.strokeStyle = 'rgba(0,0,0,0.95)';
    s.lineWidth = BEAM.halfWidth * 2.4;
    strokeBeam(s, b);
  }
  s.globalCompositeOperation = 'source-over';
  for (const v of veils) {
    const k = Math.min(1, v.life / 1.2, (v.max - v.life) / 0.4 + 0.2);
    const g = s.createRadialGradient(v.x, v.y, 4, v.x, v.y, v.radius);
    g.addColorStop(0, `rgba(18, 12, 60, ${0.85 * k})`);
    g.addColorStop(1, 'rgba(18, 12, 60, 0)');
    s.fillStyle = g;
    s.beginPath();
    s.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
    s.fill();
  }
  ctx.drawImage(layer.canvas, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const { l, poly } of polys) {
    if (poly.length < 3) continue;
    tracePolygon(ctx, poly);
    const warm = l.kind === 'lantern' ? '255, 176, 80' : '255, 205, 120';
    ctx.fillStyle = radial(ctx, l, 0, 1, `rgba(${warm}, ${0.2 * l.intensity})`, `rgba(${warm}, 0)`);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  for (const b of m.beams) {
    ctx.strokeStyle = 'rgba(255, 236, 170, 0.22)';
    ctx.lineWidth = BEAM.halfWidth * 2.6;
    strokeBeam(ctx, b);
    ctx.strokeStyle = 'rgba(255, 250, 225, 0.6)';
    ctx.lineWidth = 6;
    strokeBeam(ctx, b);
  }
  ctx.restore();
  return polys;
}

function strokeBeam(ctx, b) {
  ctx.beginPath();
  ctx.moveTo(b.ax, b.ay);
  ctx.lineTo(b.bx, b.by);
  ctx.stroke();
}
