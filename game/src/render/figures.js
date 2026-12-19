// The weaver and the four kinds of guard, standing up on the top-down floor so each reads as a
// person at a glance: a contact shadow, boots, a coat in the kind's colours, a face that turns the
// way the actor looks (the back of the head when it looks away), and the kind's own kit: the
// warden's halberd and crested helm, the sentinel's plumed helm, spear and cape, the lamplighter's
// brimmed hat and lantern pole, the listener's hood and brass ear-horns.
// Figures are drawn at the actor's position with the feet a little below it, unrotated: the facing
// shows in the face, the held kit and the vision cone. `look` is the facing as a unit vector.

const INK = 'rgba(16, 10, 30, 0.9)';
const SKIN = '#f2c48a';
const FEET_Y = 10; // the figure stands this far below the actor's point, so its body is centred on it

function ellipse(ctx, x, y, rx, ry, fill, stroke = INK, width = 1.6) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function pole(ctx, x0, y0, x1, y1, color, width = 2.5) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Light from the upper left: a sheen on the near side of a body, shadow on the far side. */
function sideLight(ctx, r) {
  const g = ctx.createLinearGradient(-r, -r * 2, r, 0);
  g.addColorStop(0, 'rgba(255, 246, 220, 0.22)');
  g.addColorStop(0.45, 'rgba(255, 246, 220, 0)');
  g.addColorStop(1, 'rgba(10, 6, 26, 0.32)');
  return g;
}

function floorShadow(ctx, r) {
  ctx.fillStyle = 'rgba(8, 4, 20, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function boots(ctx, step, color) {
  ellipse(ctx, -4, -1 - Math.max(0, step) * 2.5, 3.6, 2.6, color, null);
  ellipse(ctx, 4, -1 - Math.max(0, -step) * 2.5, 3.6, 2.6, color, null);
}

/** A bell-shaped coat from the hips (y = -3) to the shoulders (y = -22). */
function coat(ctx, fill, trim, look) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -3);
  ctx.quadraticCurveTo(-10, -21, 0, -23);
  ctx.quadraticCurveTo(10, -21, 10, -3);
  ctx.quadraticCurveTo(0, 0, -10, -3);
  ctx.fill();
  ctx.fillStyle = sideLight(ctx, 10);
  ctx.fill();
  ctx.stroke();
  // Trim down the front, shifted the way the actor faces; a belt across.
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(look.x * 4, -21);
  ctx.lineTo(look.x * 5, -3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(16, 10, 30, 0.55)';
  ctx.fillRect(-9, -11, 18, 2.5);
}

/** Collar at the neck and two brass buttons down the trim. */
function collarAndButtons(ctx, trim, look) {
  ctx.fillStyle = trim;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, -22.5);
  ctx.lineTo(look.x * 1.5, -17.5);
  ctx.lineTo(5, -22.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd77a';
  for (const by of [-14, -7]) {
    ctx.beginPath();
    ctx.arc(look.x * 4.3 + (by === -7 ? look.x * 0.6 : 0), by, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Two sleeved arms with bare hands: the kit-side hand grips at `grip`, the other hangs. */
function arms(ctx, sleeve, side, grip, skin = SKIN) {
  const hands = [
    { sx: side * 9, hx: side * grip.x, hy: grip.y },
    { sx: -side * 9, hx: -side * 11.5, hy: -7 },
  ];
  ctx.lineCap = 'round';
  for (const a of hands) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(a.sx, -19);
    ctx.lineTo(a.hx, a.hy);
    ctx.stroke();
    ctx.strokeStyle = sleeve;
    ctx.lineWidth = 4.6;
    ctx.stroke();
    ellipse(ctx, a.hx, a.hy, 2.7, 2.7, skin, INK, 1.2);
  }
}

/** Metal shoulder plates for the armoured kinds. */
function pauldrons(ctx, metal) {
  for (const sx of [-9, 9]) ellipse(ctx, sx, -20.5, 5, 3.4, metal, INK, 1.3);
}

/** A head at (0, -28). Faces show only when the actor looks towards the viewer or sideways. */
function face(ctx, look, skin = SKIN) {
  ellipse(ctx, 0, -28, 7, 7, skin);
  if (look.y < -0.45) return; // looking away: the back of the head
  const ex = look.x * 3;
  const ey = -28.5 + Math.max(0, look.y) * 1.5;
  ctx.fillStyle = '#1a1026';
  ctx.fillRect(ex - 3.2, ey - 1, 2.2, 2.6);
  ctx.fillRect(ex + 1.2, ey - 1, 2.2, 2.6);
  // Stern brows and a set mouth; a cheek in shadow on the far side.
  ctx.strokeStyle = '#1a1026';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(ex - 3.6, ey - 3);
  ctx.lineTo(ex - 0.8, ey - 2.2);
  ctx.moveTo(ex + 3.8, ey - 3);
  ctx.lineTo(ex + 1, ey - 2.2);
  ctx.moveTo(ex - 1.6, ey + 4.2);
  ctx.lineTo(ex + 1.8, ey + 4.2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120, 50, 40, 0.25)';
  ctx.beginPath();
  ctx.arc(3.5, -25.5, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** The arm raised across the eyes of a dazzled guard. */
function shieldArm(ctx, sleeve) {
  ctx.fillStyle = sleeve;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-9, -31.5, 18, 5, 2.5);
  ctx.fill();
  ctx.stroke();
}

// Held kit sits on the side the guard looks to; `side` is +1 or -1.
const KINDS = {
  warden: {
    coat: '#c23b3b', trim: '#ffd77a', grip: { x: 12, y: -17 }, metal: '#8d97a8',
    back(ctx) {},
    kit(ctx, look, side) {
      // Halberd held upright beside the body, blade outwards.
      const x = side * 12;
      pole(ctx, x, 2, x, -42, '#8a5a2b');
      ctx.fillStyle = '#e8edf5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, -42);
      ctx.quadraticCurveTo(x + side * 10, -44, x + side * 9, -33);
      ctx.quadraticCurveTo(x + side * 4, -36, x, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ellipse(ctx, x, -20, 2.6, 2.6, '#c23b3b', INK, 1.2);
    },
    hat(ctx, look) {
      // Kettle helm with a red crest running front to back.
      ellipse(ctx, 0, -31, 8.5, 5.5, '#8d97a8');
      ctx.fillStyle = '#8d97a8';
      ctx.fillRect(-8.5, -31, 17, 2.5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -29.5, 9.5, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      pole(ctx, -look.x * 4, -36, look.x * 4, -37.5, '#ff5a4a', 3);
    },
  },
  sentinel: {
    coat: '#4f6fb3', trim: '#e6ecff', grip: { x: 12, y: -19 }, metal: '#c9d3e8',
    back(ctx, look) {
      // A cape hangs behind the shoulders.
      ctx.fillStyle = '#2c3f6e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11, -20);
      ctx.lineTo(-13 - look.x * 3, -1);
      ctx.lineTo(13 - look.x * 3, -1);
      ctx.lineTo(11, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
    kit(ctx, look, side) {
      const x = side * 12;
      pole(ctx, x, 2, x, -46, '#d8c9a3', 2.2);
      ctx.fillStyle = '#e6ecff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 3, -45);
      ctx.lineTo(x, -53);
      ctx.lineTo(x + 3, -45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd77a';
      ctx.beginPath();
      ctx.moveTo(x, -44);
      ctx.lineTo(x + side * 8, -41);
      ctx.lineTo(x, -38);
      ctx.fill();
    },
    hat(ctx, look) {
      // Tall plumed helm with a visor bar.
      ellipse(ctx, 0, -31.5, 8, 6.5, '#c9d3e8');
      ctx.fillStyle = INK;
      if (look.y > -0.45) ctx.fillRect(-5 + look.x * 2.5, -30, 10, 2);
      ctx.fillStyle = '#ffd77a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2, -37);
      ctx.quadraticCurveTo(-look.x * 10, -48, -look.x * 12 + 2, -38);
      ctx.quadraticCurveTo(-look.x * 5, -40, 2, -37);
      ctx.fill();
      ctx.stroke();
    },
  },
  lamplighter: {
    coat: '#e07b1f', trim: '#fff1b8', grip: { x: 10, y: -13 },
    back(ctx) {},
    kit(ctx, look, side) {
      // A long pole carried forward with a lit lantern hanging from its tip.
      const x0 = side * 9;
      const x1 = side * 17 + look.x * 6;
      pole(ctx, x0, -10, x1, -46, '#6e4a22', 2.2);
      ctx.save();
      ctx.fillStyle = '#fff1b8';
      ctx.shadowColor = '#ffbf4d';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(x1, -40, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(x1 - 4, -45, 8, 9);
    },
    hat(ctx) {
      // Broad-brimmed hat.
      ellipse(ctx, 0, -32, 12, 3.6, '#5b3a1e');
      ellipse(ctx, 0, -35, 6.5, 4.5, '#6e4826');
      ctx.fillStyle = '#ffd77a';
      ctx.fillRect(-6, -34, 12, 1.6);
    },
  },
  listener: {
    coat: '#8b4fb3', trim: '#f2d9ff', grip: { x: 11, y: -12 },
    back(ctx) {},
    kit(ctx, look, side) {
      // A hand bell, held ready.
      const x = side * 11;
      ellipse(ctx, x, -14, 2.8, 2.8, '#8b4fb3', INK, 1.2);
      ctx.fillStyle = '#e0a640';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 4, -6);
      ctx.quadraticCurveTo(x - 4, -13, x, -13);
      ctx.quadraticCurveTo(x + 4, -13, x + 4, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
    hat(ctx) {
      // Hood with two great brass ear-horns turned outwards.
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#e0a640';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(side * 5, -30);
        ctx.lineTo(side * 15, -38);
        ctx.quadraticCurveTo(side * 19, -31, side * 15, -25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#5a2d78';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -29, 8.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(7, -24);
      ctx.lineTo(-7, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
  },
};

export function kindColors(kind) {
  return KINDS[kind] ?? KINDS.warden;
}

/** A guard standing at the origin, looking along `dir` (radians). */
export function drawGuardFigure(ctx, g, dir, time) {
  const k = kindColors(g.kind);
  const look = { x: Math.cos(dir), y: Math.sin(dir) };
  const side = look.x >= 0 ? 1 : -1;
  const moving = g.moving && !(g.dazzle > 0);
  const step = moving ? Math.sin(time * 10 + g.x * 0.05) : 0;
  ctx.save();
  ctx.translate(0, FEET_Y - Math.abs(step) * 1.2);
  floorShadow(ctx, 13);
  // Kit carried on the far side is drawn behind the body.
  const behind = look.y < -0.45;
  if (behind) k.kit(ctx, look, side);
  k.back(ctx, look);
  boots(ctx, step, '#2a2036');
  coat(ctx, k.coat, k.trim, look);
  if (!behind) collarAndButtons(ctx, k.trim, look);
  arms(ctx, k.coat, side, k.grip);
  if (k.metal) pauldrons(ctx, k.metal);
  face(ctx, look);
  k.hat(ctx, look);
  if (!behind) k.kit(ctx, look, side);
  if (g.dazzle > 0 || g.shading > 0) shieldArm(ctx, k.coat);
  ctx.restore();
}

/** The weaver: a hooded cloak, a turquoise scarf streaming behind, eyes glinting in the hood. */
export function drawWeaverFigure(ctx, p, dir, shaded, time, weaveColor) {
  const look = { x: Math.cos(dir), y: Math.sin(dir) };
  const moving = p.pace !== 'still';
  const step = moving ? Math.sin(time * 12) : 0;
  const crouch = p.pace === 'sneak' ? 3 : 0;
  ctx.save();
  ctx.translate(0, FEET_Y);
  floorShadow(ctx, 11);
  // Scarf streams away from where the weaver looks, faster at speed.
  const rate = p.pace === 'sprint' ? 16 : 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -21 + crouch);
  for (let i = 1; i <= 5; i++) ctx.lineTo(-look.x * i * 5 - (look.x === 0 ? i * 3 : 0), -21 + crouch + i * 1.6 - look.y * i * 1.2 + Math.sin(time * rate + i) * 2);
  ctx.strokeStyle = '#0d2f33';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = weaveColor;
  ctx.lineWidth = 3.8;
  ctx.stroke();
  boots(ctx, step, '#0d2f33');
  ctx.shadowColor = weaveColor;
  ctx.shadowBlur = shaded ? 14 : 6;
  ctx.fillStyle = shaded ? '#155e66' : '#1b8f93';
  ctx.strokeStyle = '#e9fffb';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-11, -1);
  ctx.quadraticCurveTo(-10, -22 + crouch, 0, -25 + crouch);
  ctx.quadraticCurveTo(10, -22 + crouch, 11, -1);
  ctx.quadraticCurveTo(0, 2, -11, -1);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = sideLight(ctx, 11);
  ctx.fill();
  ctx.stroke();
  // The cloak parts at the front over a dark lining; a silver clasp at the throat; gloved hands.
  ctx.fillStyle = '#0d2f33';
  ctx.beginPath();
  ctx.moveTo(look.x * 3 - 1.5, -20 + crouch);
  ctx.lineTo(look.x * 5 - 4, 0);
  ctx.lineTo(look.x * 5 + 4, 0);
  ctx.lineTo(look.x * 3 + 1.5, -20 + crouch);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, look.x * 3, -20.5 + crouch, 2, 2, '#e9fffb', '#0d2f33', 1);
  for (const hx of [-10, 10]) ellipse(ctx, hx + look.x * 2, -9 + crouch, 2.6, 2.6, '#0d2f33', '#e9fffb', 1);
  // Hood, with the dark opening and two glints turned the way the weaver looks.
  ctx.save();
  ctx.translate(0, crouch);
  if (look.x < 0) ctx.scale(-1, 1);
  const hood = new Path2D('M-10 -22 Q-11 -30 -6 -35 L-13 -41 Q5 -40 9 -30 L11 -21 Q0 -18 -10 -22Z');
  ctx.fillStyle = shaded ? '#2bb8ac' : weaveColor;
  ctx.strokeStyle = '#0d2f33';
  ctx.lineWidth = 1.7;
  ctx.stroke(hood);
  ctx.fill(hood);
  ctx.fillStyle = '#baffee';
  ctx.fill(new Path2D('M-10 -40 Q4 -39 8 -30 L-1 -35Z'));
  ctx.fillStyle = '#ffcf58';
  ctx.fill(new Path2D('M-6 -21 L-2 -19 L-6 -15 L-9 -19Z'));
  ctx.restore();
  if (look.y > -0.45) {
    const fx = look.x * 3;
    ellipse(ctx, fx, -27.5 + crouch, 6.8, 5.4, '#091833', null);
    ctx.fillStyle = '#e9fffb';
    ctx.fillRect(fx - 3, -28.5 + crouch, 2.1, 3.3);
    ctx.fillRect(fx + 1.2, -28.5 + crouch, 2.1, 3.3);
  }
  ctx.restore();
}

/** Where a held object sits on the weaver (relative to the actor point), for the carried sun. */
export function weaverHandsAt(dir) {
  return { x: Math.cos(dir) * 9, y: FEET_Y - 15 };
}
