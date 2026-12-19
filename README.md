# eclipse-weaver

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

ECLIPSE WEAVER is a top-down stealth game set in Orrery City, a place lit by brass sun-lamps. You play an exiled
shadow-weaver who turns bronze sun-screens and drops shutters to move real shadows across the floor, tilts
heliograph mirrors to throw sunbeams that blind the wardens, and steps through the shade itself. The shadows you
weave hide you, but the gears grind loud enough to be heard and a beam lights you up as well as them.

Then you steal the sun. In the foundry, the conservatory and the observatory the prize is a light-core, and it
burns in your hands: its lamps die, the vault bell rings, and you are the brightest thing in the dark until you
wrap it.

![The Heliograph Terrace: one mirror beam blinds Gnomon and lights the brass sun-eye, the tower gate grinds open, Brisa is blinded by a second beam, and the weaver aims a weave back into the shade while the Shadow Forecast traces each guard's next three seconds and calls the landing dark](screenshots/01-terrace-one-beam-blinds-two-guards-opens-the-gate-shadow-forecast.jpg)

## The game

- **A seven-chapter palace heist**, each chapter with its own prize and its own trick: lift a staff pass at the
  masquerade, steal the foundry's pilot sun (over the furnace, or throw the damper to open the service gate),
  weave through the conservatory's sweeping beams, recover the vault schematics from the archive, take the
  warden's seal (throw the watch lever and a patrol changes its round), light a sun-eye to open the heliograph
  tower, and carry both cores of the Last Artificial Sun out of the observatory. Missions unlock in order.
- **Four watches, 22 heists.** Each chapter can be played on up to four watches, picked on the briefing
  (1-4 or a click): Dusk as briefed; Midnight, every round walked the other way and the lamps burning low;
  Relief, wardens and lamplighters trading rounds so lanterns walk new routes; Late, every round half a lap on
  and one tool fewer of each. The map and the prize stay, but the windows you learned at Dusk move. A watch is
  offered only if the look-ahead test player finishes it unseen at the game's own seed and it differs from Dusk
  (guards over 1.4 tiles from their Dusk places on average, or over 5% of the floor lit differently): 22 of the
  28 qualify. Each watch keeps its own best rank, shown as a pip beside the chapter in the campaign panel.
- **The Stolen Sun.** A lifted light-core is a real light in your hands, in the same light list every guard uses:
  it lights you and the floor around you, its plinth lamps die, and the vault bell rings 2.5 s later and draws
  the nearest guards. A guard who glimpses the glow from beyond his sight goes to look at the light, not at you.
  Hold C to wrap it: dim and slow, no sprint, no weave. A weave still only lands in the room's own shade.
- **Gates.** Staff-pass gates, lever gates and sun-eye gates block bodies, sight and light while shut. They grind
  as they move, so guards come to see, and never close on anyone standing in the doorway.
- **The shadow weave (Q).** Hold Q to see a thread to the cursor, release to step along it: silent, up to about
  four tiles, but only onto shaded floor and never through a wall or screen. Two threads per mission; a spent
  thread re-spins after six seconds of rest in deep shadow.
- **Shadow Forecast.** While you hold Q, the game runs the world three seconds ahead on a copy, the weave
  taken and you standing still where it lands: each guard's next three seconds show as a dotted trail with a
  dot for every second and a see-through double of the guard where it ends, and the aim reads SAFE 3s+ or
  SEEN IN 0.8s. The guard who would notice you is drawn in red and tagged SEES YOU. Patrols are fixed, so the
  trails are sure; a guard's reaction to you is the simulation's own best guess.
- **Heliograph mirrors (E).** Tilting a mirror swings its sunbeam. The beam stops at walls and screens, lights the
  floor it crosses, keys any brass sun-eye it rests on, and dazzles any guard in it: blind for 4.5 seconds, then shading his eyes for six. A guard
  whose round crosses a beam is blinded on every lap, a rhythm you can learn.
- **Light is the stealth.** Every lamp and beam casts a visibility polygon against the walls and devices. The same
  polygons draw the light on screen and decide how fast a guard notices you, so what looks safe is safe.
- **Four kinds of guard, 33 on duty in all.** Wardens walk fixed rounds; lamplighters carry a lantern that lights any
  shade they pass; sentinels hold a post with a long gaze but see only lit ground; bell-listeners hear twice as far
  and see little.
- **Guards that can be read and recovered from.** Each guard has a suspicion meter, a state (on rounds,
  suspicious, investigating, searching, hunting, or dazzled) and a speech bubble; the alarm ladder on the top bar
  (calm, suspicious, searching, hunted) shows the worst of them with a hint for getting back to calm.
  A guard who is already investigating or chasing can only follow you while he sees you clearly (up close, or
  with you in light): slip into deep shade and he goes to where he last saw you and searches there. Up close,
  shade does not save you, and a lamplighter brings his own light. Step back into shade and suspicion drains
  away; a guard who saw you walks to where you were, searches, then goes back to the round.
- **Every troubled guard says what he will do next**, under his name on the map and read from his brain:
  SEES YOU · ALARM IN 1.2s while he watches you (his meter's gap over his sight rate), UNSURE · CALM IN 2.0s
  once he does not, COMING TO LOOK, SEARCHING · 6s LEFT, BACK TO HIS ROUND. A guard who gives up after
  coming close calls NEAR MISS · his name · LOST INTEREST.
- **Sound.** Footsteps are louder on grates and tile than on carpet, sneaking is quiet and sprinting is loud;
  walls muffle sound and working gears mask it. Turning a screen grinds and can draw a guard.
- **Three tools:** a pebble that clatters where it lands, a chime decoy that rings after a delay, and a shade veil
  that blooms a pool of shadow for nine seconds.
- **Seven places, not one grid.** Each district lays its own floor across whole rooms (palace marble with
  brass rosettes, soot-stained foundry flagstones, terrace marble with gold seams, glazed mosaic, woven carpet,
  raked gravel, lawn) and dresses the face of its walls: palace drapes and paintings, foundry pipes and valves,
  conservatory glass and ivy, archive bookshelves, barracks banners and halberd racks, terrace arches, observatory
  star panels. Flat set pieces mark the rooms (foundry rails and hazard plates, scattered manuscripts, the war
  room's city map, stitched constellations), and the Last Artificial Sun burns in its orrery. All of it sits on
  wall tiles or flat on the floor, so the art never hides a wall or invents one.
- **Four kinds of guard, four silhouettes, standing up:** the warden's crested helm and halberd, the
  lamplighter's brimmed hat and lantern pole, the sentinel's plumed helm, spear and cape, the listener's hood
  and brass ear-horns. Faces turn the way each one looks; a dazzled guard throws an arm across his eyes.
- **Ranks:** GHOST (never spotted), SHADOW (spotted once at most), INFILTRATOR and SURVIVOR. The results card
  maps the route you took and marks where you wove, worked a device, threw a tool, dazzled a guard or were seen.
- **Mastery seals:** beside the rank, each mission keeps three seals across runs: UNSEEN, ALL RELICS and
  UNDER PAR (its par time shows under the clock). Relics sit off the direct route (the conservatory's is on a
  shaded island between sweeping beams: time the sweep or weave in), so speed and a full sweep pull apart.

## Controls

| Key | Action |
| --- | --- |
| WASD or arrows | move |
| Shift (hold) | sneak: slow and quiet |
| Space (hold) | sprint: fast and loud |
| E | turn a sun-screen, tilt a mirror, work a shutter or lever, hide in an alcove |
| C (hold) | wrap a stolen core: dim and slow |
| Q (hold, release) | weave: step through shade to the cursor |
| 1 2 3, then click | pick a tool and throw it |
| Tab (hold) | show the guards' patrol routes |
| R | retry the mission |
| Esc | pause: volume, reduced effects, routes, quit |

## Run it

```sh
node serve.ts   # then open http://localhost:8080 in desktop Chrome
```

Hand-in (writes game/, screenshots/ and dossier.json to `out/`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests (Node 22.18+): geometry, perception, simulation, levels, progression, and a look-ahead test player that
finishes every mission, on every watch offered, unseen through the real simulation:

```sh
node --test tests/*.test.mjs
```

## Code

Plain ES modules and Canvas 2D, no libraries, a fixed 60 Hz simulation. `game/src/` is split by job: `geometry/`
and `lighting/` (visibility polygons and exposure), `perception/` (vision, hearing, suspicion), `ai/` (the guard
state machine and one file per state), `navigation/` (A*), `world/` and `world/devices/` (screens, shutters,
lamps, mirrors), `abilities/` (the shadow weave), `tools/`, `missions/`
(one file per level, and `watchShifts.js` for the watches), `render/`, `ui/` and `ui/screens/`, `audio/` (WebAudio synthesis, no sound files) and
`progression/` (the save).

---

<sub>Entered on [make.fun](https://make.fun/?ref=Z1s7h5w8&utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
