// Keyboard and mouse. Held keys are read each step; presses are queued so a tap between two steps
// is never lost. Mouse coordinates are converted from the CSS-scaled canvas to its 1280x800 space.
import { VIEW_W, VIEW_H } from '../render/layout.js';

export function createInput(canvas) {
  const input = { held: new Set(), pressed: [], clicks: [], mouse: { x: 0, y: 0 } };
  window.addEventListener('keydown', (e) => {
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.push(e.code);
    input.held.add(e.code);
  });
  window.addEventListener('keyup', (e) => input.held.delete(e.code));
  window.addEventListener('blur', () => input.held.clear());
  canvas.addEventListener('mousemove', (e) => {
    input.mouse = toCanvas(canvas, e);
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouse = toCanvas(canvas, e);
    input.clicks.push({ ...input.mouse, button: e.button });
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  return input;
}

function toCanvas(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H };
}

export function isHeld(input, ...codes) {
  return codes.some((c) => input.held.has(c));
}

/** Take this frame's key presses and clicks (and clear them). */
export function drainInput(input) {
  const pressed = input.pressed;
  const clicks = input.clicks;
  input.pressed = [];
  input.clicks = [];
  return { pressed, clicks };
}

/** Movement vector and pace from held keys. */
export function readMovement(input) {
  const mx = (isHeld(input, 'KeyD', 'ArrowRight') ? 1 : 0) - (isHeld(input, 'KeyA', 'ArrowLeft') ? 1 : 0);
  const my = (isHeld(input, 'KeyS', 'ArrowDown') ? 1 : 0) - (isHeld(input, 'KeyW', 'ArrowUp') ? 1 : 0);
  return { mx, my, sneak: isHeld(input, 'ShiftLeft', 'ShiftRight'), sprint: isHeld(input, 'Space') };
}
