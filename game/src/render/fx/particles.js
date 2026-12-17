// Small bursts that make actions feel physical: sparks off grinding gears, a turquoise flare when a
// light-core is lifted, gold glints for relics, and slow dust motes drifting through lamplight.
export function createParticles() {
  return { list: [] };
}

export function burst(ps, x, y, color, count, speed, life) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.6);
    ps.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, color, size: 2 + Math.random() * 2 });
  }
}

export function particlesFromFx(ps, fx) {
  if (fx.type === 'core') burst(ps, fx.x, fx.y, '#bffcf6', 34, 120, 0.9);
  if (fx.type === 'relic') burst(ps, fx.x, fx.y, '#ffd77a', 20, 90, 0.7);
  if (fx.type === 'screenTurned' || fx.type === 'mirrorTurned') burst(ps, fx.x, fx.y, '#ffbf4d', 10, 60, 0.5);
  if (fx.type === 'weave') {
    burst(ps, fx.fromX, fx.fromY, '#1b9c93', 16, 70, 0.6);
    burst(ps, fx.x, fx.y, '#3ee0d0', 22, 90, 0.7);
  }
  if (fx.type === 'dazzle') burst(ps, fx.x, fx.y - 14, '#fff3c4', 18, 80, 0.7);
  if (fx.type === 'caught') burst(ps, fx.x, fx.y, '#ff4a4a', 30, 140, 0.8);
  if (fx.type === 'spotted') burst(ps, fx.x, fx.y - 26, '#ff4a4a', 12, 70, 0.6);
}

export function updateParticles(ps, dt) {
  for (const p of ps.list) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    p.life -= dt;
  }
  ps.list = ps.list.filter((p) => p.life > 0);
}

export function drawParticles(ctx, ps) {
  ctx.save();
  for (const p of ps.list) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.restore();
}

/** Dust motes that only show where a light polygon falls. */
export function drawDustInLight(ctx, polys, time, reduced) {
  if (reduced) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
  for (const { l, poly } of polys) {
    if (poly.length < 3 || l.kind === 'lantern') continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.clip();
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996 + time * 0.07;
      const r = (l.radius * 0.8 * ((i * 37) % 14)) / 14;
      ctx.fillRect(l.x + Math.cos(a) * r, l.y + Math.sin(a) * r + Math.sin(time + i) * 4, 2, 2);
    }
    ctx.restore();
  }
  ctx.restore();
}
