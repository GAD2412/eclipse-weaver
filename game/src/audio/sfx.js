// What each game event sounds like. Footsteps change with the floor; guards' own steps are played
// quieter and panned by distance, so you can hear where a patrol is before you see it.
import { tone, noise } from './synth.js';

const STEP_SOUND = {
  stone: { freq: 900, gain: 0.05 },
  carpet: { freq: 400, gain: 0.02 },
  moss: { freq: 500, gain: 0.025 },
  gravel: { freq: 2400, gain: 0.09 },
  grate: { freq: 1600, gain: 0.08 },
  tile: { freq: 1300, gain: 0.06 },
};

export function playFx(fx) {
  switch (fx.type) {
    case 'step': {
      const s = STEP_SOUND[fx.surface] ?? STEP_SOUND.stone;
      noise(0.07, { freq: s.freq, q: 1.5, gain: s.gain });
      break;
    }
    case 'screenTurned':
      for (let i = 0; i < 4; i++) noise(0.08, { freq: 300 + i * 40, q: 6, gain: 0.12, delay: i * 0.12 });
      break;
    case 'mirrorTurned':
      for (let i = 0; i < 3; i++) noise(0.07, { freq: 900 + i * 120, q: 8, gain: 0.08, delay: i * 0.1 });
      tone(1760, 0.4, { type: 'sine', gain: 0.03, delay: 0.3 });
      break;
    case 'weave':
      noise(0.3, { freq: 1200, q: 0.6, gain: 0.05 });
      tone(880, 0.35, { type: 'sine', gain: 0.06, slide: -440 });
      break;
    case 'weaveFailed':
      tone(160, 0.15, { type: 'square', gain: 0.03 });
      break;
    case 'threadSpun':
      tone(1046, 0.25, { type: 'triangle', gain: 0.04 });
      break;
    case 'dazzle':
      tone(2093, 0.5, { type: 'sine', gain: 0.06 });
      tone(2637, 0.4, { type: 'sine', gain: 0.04, delay: 0.06 });
      break;
    case 'shutterMoved':
      noise(0.5, { freq: 700, q: 3, gain: 0.12 });
      break;
    case 'hid':
      noise(0.25, { freq: 500, q: 0.7, gain: 0.05 });
      break;
    case 'throw':
      noise(0.12, { freq: 1800, q: 0.8, gain: 0.04 });
      break;
    case 'sound':
      if (fx.kind === 'pebble') noise(0.09, { freq: 2600, q: 4, gain: 0.12 });
      if (fx.kind === 'chime') tone(1320, 0.9, { type: 'triangle', gain: 0.1 });
      if (fx.kind === 'bell') [392, 392].forEach((f, i) => tone(f, 1.4, { type: 'sine', gain: 0.14, delay: i * 0.7 }));
      if (fx.kind === 'gate' || fx.kind === 'lever') noise(0.5, { freq: 180, q: 2, gain: 0.14 });
      break;
    case 'item':
    case 'receiverLit':
      tone(784, 0.3, { type: 'triangle', gain: 0.09 });
      tone(1175, 0.4, { type: 'triangle', gain: 0.08, delay: 0.1 });
      break;
    case 'core':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.1, delay: i * 0.08 }));
      break;
    case 'relic':
      tone(988, 0.3, { type: 'triangle', gain: 0.09 });
      tone(1318, 0.4, { type: 'triangle', gain: 0.08, delay: 0.09 });
      break;
    case 'exitLocked':
      tone(180, 0.2, { type: 'square', gain: 0.04 });
      break;
    case 'nearMiss':
      tone(420, 0.25, { type: 'sine', gain: 0.08, slide: -120 });
      break;
    case 'spotted':
      tone(660, 0.18, { type: 'sawtooth', gain: 0.08 });
      tone(880, 0.3, { type: 'sawtooth', gain: 0.08, delay: 0.12 });
      break;
    case 'lostSight':
      tone(500, 0.3, { type: 'sine', gain: 0.05, slide: -200 });
      break;
    case 'caught':
      tone(220, 0.8, { type: 'sawtooth', gain: 0.12, slide: -120 });
      break;
    case 'extract':
      [392, 523, 659, 784].forEach((f, i) => tone(f, 0.7, { type: 'sine', gain: 0.1, delay: i * 0.12 }));
      break;
    default:
  }
}

/** A guard's footfall, quieter the farther it is; nothing beyond earshot. */
export function playGuardStep(dx, dy) {
  const dist = Math.hypot(dx, dy);
  if (dist >= 420) return;
  const pan = Math.max(-1, Math.min(1, dx / 200));
  noise(0.06, { freq: 700, q: 1.2, pan, gain: 0.05 * (1 - dist / 420) });
}

export function playUi() {
  tone(740, 0.08, { type: 'triangle', gain: 0.05 });
}
