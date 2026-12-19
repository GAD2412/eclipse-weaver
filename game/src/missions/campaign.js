// The campaign: Orrery City's districts in order. Each mission adds one new idea on top of the last.
import lanternGate from './levels/01-lanternGate.js';
import brassFoundry from './levels/02-brassFoundry.js';
import glassConservatory from './levels/03-glassConservatory.js';
import archiveOfSuns from './levels/04-archiveOfSuns.js';
import wardensResidence from './levels/05-wardensResidence.js';
import heliographTerrace from './levels/06-heliographTerrace.js';
import eclipseObservatory from './levels/07-eclipseObservatory.js';

import hangingGardens from './levels/08-hangingGardens.js';

export const CAMPAIGN = [lanternGate, brassFoundry, glassConservatory, archiveOfSuns, wardensResidence, heliographTerrace, eclipseObservatory, hangingGardens];

export function missionIndexById(id) {
  return CAMPAIGN.findIndex((l) => l.id === id);
}
