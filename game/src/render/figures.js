// Top-down figures for the weaver and the four kinds of guard, drawn in local space facing +x.
// Each kind has its own silhouette so it reads at a glance: the warden's halberd, the
// lamplighter's lantern pole, the sentinel's spear and plume, the listener's brass ear-horns.
// Feet step while moving; a dazzled or shading guard lifts an arm across the eyes.

const INK = '#1a1026';

function blob(ctx, x, y, rx, ry, fill, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function pole(ctx, x0, y0, x1, y1, color, width = 3) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Two feet that swing while walking; `phase` advances with distance walked. */
function feet(ctx, phase, moving) {
  const s = moving ? Math.sin(phase) * 5 : 0;
  blob(ctx, 2 + s, -6, 4.5, 3, '#2a1d33', null);
  blob(ctx, 2 - s, 6, 4.5, 3, '#2a1d33', null);
}

const KINDS = {
  warden: {
    coat: '#c23b3b', trim: '#ffd77a', helm: '#7d8796',
    gear(ctx) {
      pole(ctx, -10, 13, 26, 13, '#8a5a2b');
      ctx.fillStyle = '#e8edf5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(22, 13);
      ctx.quadraticCurveTo(25, 4, 31, 7);
      ctx.lineTo(33, 13);
      ctx.lineTo(31, 19);
      ctx.quadraticCurveTo(25, 22, 22, 13);
      ctx.fill();
      ctx.stroke();
    },
    hat(ctx) {
      blob(ctx, 3, 0, 7, 7, this.helm);
      pole(ctx, -3, 0, 9, 0, '#ff6a5a', 2.5);
    },
  },
  lamplighter: {
    coat: '#e07b1f', trim: '#fff1b8', helm: '#5b3a1e',
    gear(ctx) {
      pole(ctx, -4, 12, 24, 16, '#6e4a22');
      ctx.save();
      ctx.fillStyle = '#fff1b8';
      ctx.shadowColor = '#ffbf4d';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(26, 17, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, 12.5, 8, 9);
    },
    hat(ctx) {
      blob(ctx, 2, 0, 8.5, 8.5, this.helm);
      blob(ctx, 4, 0, 5.5, 5.5, '#f2c48a');
    },
  },
  sentinel: {
    coat: '#4f6fb3', trim: '#e6ecff', helm: '#c9d3e8',
    gear(ctx) {
      ctx.fillStyle = '#2c3f6e';
      ctx.beginPath();
      ctx.moveTo(-4, -12);
      ctx.lineTo(-17, -15);
      ctx.lineTo(-17, 15);
      ctx.lineTo(-4, 12);
      ctx.fill();
      pole(ctx, -12, -13, 30, -13, '#d8c9a3', 2.5);
      ctx.fillStyle = '#e6ecff';
      ctx.beginPath();
      ctx.moveTo(30, -17);
      ctx.lineTo(38, -13);
      ctx.lineTo(30, -9);
      ctx.fill();
    },
    hat(ctx) {
      blob(ctx, -5, 0, 6, 3.5, '#ffd77a', null);
      blob(ctx, 3, 0, 7, 7, this.helm);
      ctx.fillStyle = INK;
      ctx.fillRect(7, -4, 3, 8);
    },
  },
  listener: {
    coat: '#8b4fb3', trim: '#f2d9ff', helm: '#5a2d78',
    gear() {},
    hat(ctx) {
      blob(ctx, 2, 0, 7, 7, this.helm);
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#e0a640';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, side * 5);
        ctx.lineTo(-4, side * 17);
        ctx.quadraticCurveTo(4, side * 20, 9, side * 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },
  },
};

export function kindColors(kind) {
  return KINDS[kind] ?? KINDS.warden;
}

/** A guard in local space (already translated and rotated to its facing). */
export function drawGuardFigure(ctx, g, time) {
  const k = kindColors(g.kind);
  const moving = g.moving && !(g.dazzle > 0);
  blob(ctx, -1, 3, 15, 13, 'rgba(10, 6, 30, 0.35)', null);
  feet(ctx, time * 10 + g.x * 0.05, moving);
  k.gear(ctx);
  // Body: shoulders across, with the coat's trim at the collar.
  blob(ctx, -1, 0, 9, 14, k.coat);
  ctx.strokeStyle = k.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -10);
  ctx.quadraticCurveTo(-6, 0, -3, 10);
  ctx.stroke();
  const shield = g.dazzle > 0 || g.shading > 0;
  const swing = moving ? Math.sin(time * 10 + g.x * 0.05) * 3 : 0;
  blob(ctx, 1 - swing, -13, 4, 4, k.coat);
  if (shield) {
    // Forearm across the eyes against the glare.
    pole(ctx, 1, 13, 11, 2, k.coat, 6);
    blob(ctx, 11, 0, 3.5, 5, '#f2c48a');
  } else blob(ctx, 1 + swing, 13, 4, 4, k.coat);
  k.hat(ctx);
}

/** The weaver: hooded cloak, turquoise scarf streaming behind, smaller while sneaking. */
export function drawWeaverFigure(ctx, p, shaded, time, weaveColor) {
  const moving = p.pace !== 'still';
  const s = p.pace === 'sneak' ? 0.9 : 1;
  ctx.scale(s, s);
  feet(ctx, time * 12, moving);
  // Scarf ribbons trail behind and ripple faster at speed.
  const rate = p.pace === 'sprint' ? 16 : 8;
  ctx.strokeStyle = weaveColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-2, side * 4);
    for (let i = 1; i <= 4; i++) ctx.lineTo(-2 - i * 6, side * (4 + i * 1.5) + Math.sin(time * rate + i + side) * 2.5);
    ctx.stroke();
  }
  ctx.shadowColor = weaveColor;
  ctx.shadowBlur = shaded ? 14 : 6;
  // Cloak: a teardrop that flares behind.
  ctx.fillStyle = shaded ? '#155e66' : '#1b8f93';
  ctx.strokeStyle = '#e9fffb';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.quadraticCurveTo(6, -13, -8, -12);
  ctx.quadraticCurveTo(-17 + Math.sin(time * 8) * 2, 0, -8, 12);
  ctx.quadraticCurveTo(6, 13, 10, 0);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Hood with a dark opening where the face is.
  blob(ctx, 2, 0, 7.5, 7.5, shaded ? '#2bb8ac' : weaveColor, '#0d2f33');
  ctx.fillStyle = '#0d2f33';
  ctx.beginPath();
  ctx.arc(5, 0, 4.5, -1.2, 1.2);
  ctx.fill();
  ctx.fillStyle = '#e9fffb';
  ctx.fillRect(6.5, -2.5, 1.6, 1.6);
  ctx.fillRect(6.5, 1, 1.6, 1.6);
}
