// The guard state machine. Perception (vision, hearing, suspicion) feeds transitions; each state
// file moves the body. PATROL -> SUSPICIOUS -> INVESTIGATE -> SEARCH -> RETURN, and ALERT when spotted.
import { evaluateGuardVision } from '../perception/vision.js';
import { updateSuspicion, addHeardSuspicion, SUSPICION } from '../perception/suspicion.js';
import { say, turnToward } from '../entities/guard.js';
import { enterPatrol, updatePatrol } from './states/patrol.js';
import { enterInvestigate, updateInvestigate } from './states/investigate.js';
import { enterSearch, updateSearch } from './states/search.js';
import { enterPursue, updatePursue } from './states/pursue.js';
import { enterReturn, updateReturn } from './states/returnToPost.js';
import { raiseLocalAlarm } from './alertNetwork.js';
import { BEAM } from '../world/devices/heliostat.js';

export const STATE_LABELS = {
  patrol: 'ON ROUNDS',
  suspicious: 'SUSPICIOUS',
  investigate: 'INVESTIGATING',
  search: 'SEARCHING',
  alert: 'ALARM · HUNTING',
  return: 'RETURNING',
};

const HEARD_LINES = {
  footstep: 'Footsteps? Who walks there?',
  grind: "Who's turning the screens?",
  rattle: 'That shutter just moved...',
  gate: 'The gate is moving! Who keyed it?',
  lever: 'Somebody is at the levers!',
  pebble: 'What was that clatter?',
  chime: 'A chime? Over there...',
  bell: 'The vault bell! Someone took the light!',
};

export function setState(guard, state, ctx, data) {
  guard.state = state;
  guard.stateTime = 0;
  if (state === 'patrol') enterPatrol(guard);
  else if (state === 'investigate') enterInvestigate(guard, data.x, data.y);
  else if (state === 'search') enterSearch(guard, ctx, data?.duration ?? 9);
  else if (state === 'alert') enterPursue(guard);
  else if (state === 'return') enterReturn(guard);
}

/**
 * One simulation step for one guard. ctx: { nav, rng, time, player, exposure, segments, guards, emit }.
 * emit(type, payload) reports 'spotted', 'nearMiss', 'caught', 'alarm' to the mission.
 */
export function updateGuardBrain(guard, ctx, dt) {
  guard.stateTime += dt;
  if (guard.bubble && (guard.bubble.time -= dt) <= 0) guard.bubble = null;

  // Dazzled by a mirror beam: he stands rubbing his eyes, sees nothing, and his suspicion holds.
  if (guard.dazzle > 0) {
    guard.dazzle -= dt;
    guard.moving = false;
    guard.seesPlayer = false;
    if (guard.dazzle <= 0) {
      guard.shading = BEAM.shadeTime;
      say(guard, 'Blasted mirrors... where was I?');
    }
    return;
  }

  const seen = evaluateGuardVision(guard, ctx.player, ctx.segments, ctx.exposure);
  guard.seesPlayer = seen.visible;
  guard.sightRate = seen.visible && !seen.glow ? seen.rate : 0; // for the on-map 'alarm in' readout
  // Any sighting is a clue for a guard still on his round, but once he is investigating, searching
  // or chasing, only a clear sighting gives him a fix: a glimpse in shade raises suspicion and
  // nothing more, so slipping into deep shade throws off the chase.
  const committed = guard.state === 'investigate' || guard.state === 'search' || guard.state === 'alert';
  if (seen.clear || (seen.visible && !committed)) guard.lastSeen = { x: ctx.player.x, y: ctx.player.y };
  const ev = updateSuspicion(guard, seen, dt);

  if (ev === 'spotted' && guard.state !== 'alert') {
    setState(guard, 'alert', ctx);
    say(guard, 'There! An intruder in the light!');
    ctx.emit('spotted', guard);
    const answered = raiseLocalAlarm(guard, ctx.guards, (g, at) => {
      g.suspicion = Math.max(g.suspicion, 0.7);
      setState(g, 'investigate', ctx, at);
    });
    ctx.emit('alarm', { guard, answered });
  } else if (ev === 'nearMiss') {
    ctx.emit('nearMiss', guard);
  }

  // A silent sun double can draw the eye once. A real fix, a hunt or a listener's ears win.
  const image = ctx.double;
  if (image && !seen.clear && guard.state !== 'alert' && guard.kind !== 'listener'
      && !image.fooled.includes(guard.id) && evaluateGuardVision(guard, image, ctx.segments, 1).visible) {
    image.fooled.push(guard.id);
    setState(guard, 'investigate', ctx, image);
    guard.target.double = true;
    say(guard, 'There, in the light!');
  }
  decide(guard, ctx, seen);
  act(guard, ctx, dt, seen);

  if (guard.state === 'alert' && seen.visible && seen.dist < 24) ctx.emit('caught', guard);
}

function decide(guard, ctx, seen) {
  const s = guard.suspicion;
  switch (guard.state) {
    case 'patrol':
    case 'return':
      if (seen.visible && s >= SUSPICION.suspiciousAt) {
        setState(guard, 'suspicious', ctx);
        say(guard, seen.glow ? 'A light... where no lamp should be.' : 'Hm? Something in the shade...');
      }
      break;
    case 'suspicious':
      if (s >= SUSPICION.investigateAt) {
        setState(guard, 'investigate', ctx, guard.lastSeen);
        say(guard, seen.glow ? 'That glow is moving. Someone has the light!' : "Who's there? Show yourself.");
        if (seen.glow) guard.chasingLight = true;
      } else if (s < 0.06) {
        setState(guard, guard.post || guard.route.length ? 'return' : 'patrol', ctx);
        say(guard, 'Just the light playing tricks.');
      }
      break;
    case 'investigate':
    case 'search':
      if (seen.clear && s >= SUSPICION.investigateAt && guard.lastSeen) guard.target = { ...guard.lastSeen };
      break;
    default:
      break;
  }
}

function act(guard, ctx, dt, seen) {
  switch (guard.state) {
    case 'patrol':
      updatePatrol(guard, ctx, dt);
      break;
    case 'suspicious':
      guard.moving = false;
      if (guard.lastSeen) turnToward(guard, Math.atan2(guard.lastSeen.y - guard.y, guard.lastSeen.x - guard.x), dt);
      break;
    case 'investigate':
      if (updateInvestigate(guard, ctx, dt)) setState(guard, 'search', ctx, { duration: 8 });
      break;
    case 'search':
      if (updateSearch(guard, ctx, dt)) {
        setState(guard, 'return', ctx);
        say(guard, 'Nothing. Back to my round.');
      }
      break;
    case 'alert':
      if (updatePursue(guard, ctx, dt, seen.clear) === 'lost') {
        guard.suspicion = 0.75;
        guard.target = guard.lastSeen;
        setState(guard, 'search', ctx, { duration: 12 });
        say(guard, 'Lost them... they must be close.');
        ctx.emit('lostSight', guard);
      }
      break;
    case 'return':
      if (updateReturn(guard, ctx, dt)) setState(guard, 'patrol', ctx);
      break;
    default:
      break;
  }
}

/** A guard heard something: walk over to check, unless already hunting you. */
export function onGuardHeard(guard, sound, strength, ctx) {
  if (guard.state === 'alert') {
    if (sound.source === 'player' && strength > 0.35) guard.lastSeen = { x: sound.x, y: sound.y };
    return;
  }
  const bump = sound.kind === 'footstep' ? 0.22 * strength : 0.12 * strength;
  addHeardSuspicion(guard, bump);
  if (guard.state === 'investigate' || guard.state === 'search') {
    guard.target = { x: sound.x, y: sound.y };
    if (guard.state === 'search') setState(guard, 'investigate', ctx, guard.target);
    return;
  }
  setState(guard, 'investigate', ctx, { x: sound.x, y: sound.y });
  say(guard, HEARD_LINES[sound.kind] ?? 'What was that?');
}
