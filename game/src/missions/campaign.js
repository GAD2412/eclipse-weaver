// The campaign: Orrery City's districts in order. Each mission adds one new idea on top of the last.
import lanternGate from './levels/01-lanternGate.js';

export const CAMPAIGN = [lanternGate];

export function missionIndexById(id) {
  return CAMPAIGN.findIndex((l) => l.id === id);
}
