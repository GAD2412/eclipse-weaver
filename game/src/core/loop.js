// Fixed-step game loop: the simulation always advances in exact 1/60 s steps (so guard behaviour
// is the same on every machine), and the screen draws once per animation frame.
export const STEP = 1 / 60;
const MAX_STEPS = 5;

export function startLoop(update, render) {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < MAX_STEPS) {
      update(STEP);
      acc -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS) acc = 0;
    render(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
