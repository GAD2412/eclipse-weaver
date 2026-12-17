// Local alarms: a guard who spots you shouts, and only guards within earshot of the shout come
// running to where you were seen. No global omniscience: distant wardens keep their rounds.
import { say } from '../entities/guard.js';

export const SHOUT_RADIUS = 300;

/** Returns the guards that answered the shout. */
export function raiseLocalAlarm(caller, guards, onAnswer) {
  const answered = [];
  for (const g of guards) {
    if (g === caller || g.state === 'alert') continue;
    if (Math.hypot(g.x - caller.x, g.y - caller.y) > SHOUT_RADIUS) continue;
    say(g, `Coming, ${caller.name}!`);
    onAnswer(g, caller.lastSeen ?? { x: caller.x, y: caller.y });
    answered.push(g);
  }
  return answered;
}
