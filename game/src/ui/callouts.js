// Floating callouts for the moments that matter: NEAR MISS, SPOTTED, LOST THEM, core and relic
// pickups, a locked exit. Each rises and fades where it happened.
const STYLE = {
  nearMiss: { text: 'NEAR MISS', color: '#ffd04a', size: 20 },
  lostSight: { text: 'LOST YOU · STAY IN SHADE', color: '#ff9b3d', size: 14 },
  core: { text: 'CORE TAKEN · HOLD C TO WRAP IT', color: '#fff3c4', size: 16 },
  lampsDie: { text: 'ITS LAMP DIES · YOU ARE THE LIGHT NOW', color: '#ffd77a', size: 14 },
  bellSwing: { text: 'THE VAULT BELL SWINGS · LEAVE', color: '#ff9b3d', size: 14 },
  relic: { text: '+ STAR RELIC', color: '#ffd77a', size: 15 },
  exitLocked: { text: 'EXIT LOCKED · TAKE THE CORE', color: '#ff8080', size: 14 },
  hid: { text: 'HIDDEN', color: '#3ee0d0', size: 14 },
  threadSpun: { text: '+1 WEAVE THREAD', color: '#3ee0d0', size: 13 },
  receiverLit: { text: 'RECEIVER ALIGNED · GATE OPENING', color: '#ffd77a', size: 15 },
  receiverDark: { text: 'BEAM OFF THE EYE · GATE CLOSING', color: '#ff9b3d', size: 13 },
  gateOpening: { text: 'THE GATE GRINDS OPEN · GUARDS HEAR IT', color: '#ffd77a', size: 13 },
  leverThrown: { text: 'LEVER THROWN · CLANK', color: '#e8d3a0', size: 13 },
};

export function createCallouts() {
  return { list: [], lastExitLocked: -10 };
}

// Below the field's headline banner, a callout never lands on another one: it stacks up, or down
// when it would run into the banner.
const TOP = 48;
function place(cs, x, y) {
  const busy = (yy) => cs.list.some((c) => Math.abs(c.y - yy) < 18 && Math.abs(c.x - x) < 240);
  while (busy(y) && y >= TOP) y -= 20;
  if (y < TOP) for (y = TOP; busy(y); ) y += 20;
  return y;
}

export function calloutFromFx(cs, fx, time) {
  if (fx.type === 'spotted') {
    cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y - 44), text: `SPOTTED BY ${fx.name.toUpperCase()}!`, color: '#ff4a4a', size: 17, life: 1.8, max: 1.8 });
    return;
  }
  if (fx.type === 'nearMiss' && fx.name) {
    cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y - 30), text: `NEAR MISS · ${fx.name.toUpperCase()} LOST INTEREST`, color: '#ffd04a', size: 17, life: 2, max: 2 });
    return;
  }
  if (fx.type === 'dazzle') {
    cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y - 72), text: `${fx.name.toUpperCase()} DAZZLED · BLIND`, color: '#fff3c4', size: 15, life: 1.8, max: 1.8 });
    return;
  }
  if (fx.type === 'weaveFailed') {
    cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y - 26), text: fx.reason, color: '#ff8080', size: 13, life: 1.4, max: 1.4 });
    return;
  }
  if (fx.type === 'item') {
    const name = { pass: 'STAFF PASS', schematics: 'VAULT SCHEMATICS', seal: "WARDEN'S SEAL", lens: 'SUN-LENS' }[fx.kind] ?? 'PRIZE';
    cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y - 30), text: `${name} TAKEN`, color: '#fff3c4', size: 16, life: 2.4, max: 2.4 });
    return;
  }
  if (fx.type === 'exitLocked') {
    if (time - cs.lastExitLocked < 2) return;
    cs.lastExitLocked = time;
  }
  const s = STYLE[fx.type];
  if (!s) return;
  const lift = { lampsDie: 6, bellSwing: -58 }[fx.type] ?? -26;
  const life = fx.type === 'core' || fx.type === 'lampsDie' || fx.type === 'bellSwing' ? 2.6 : 1.6;
  cs.list.push({ x: fx.x, y: place(cs, fx.x, fx.y + lift), text: s.text, color: s.color, size: s.size, life, max: life });
}

export function updateCallouts(cs, dt) {
  for (const c of cs.list) {
    c.life -= dt;
    c.y = Math.max(TOP - 6, c.y - 16 * dt);
  }
  cs.list = cs.list.filter((c) => c.life > 0);
}

export function drawCallouts(ctx, cs) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const c of cs.list) {
    ctx.globalAlpha = Math.min(1, c.life / 0.4);
    ctx.font = `800 ${c.size}px "Avenir Next", Arial, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1a1026';
    const half = ctx.measureText(c.text).width / 2 + 6;
    const x = Math.max(half, Math.min(1024 - half, c.x));
    ctx.strokeText(c.text, x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, x, c.y);
  }
  ctx.restore();
}
