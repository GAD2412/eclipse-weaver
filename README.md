# eclipse-weaver

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

ECLIPSE WEAVER is a top-down stealth game set in Orrery City, a place lit by brass sun-lamps. You play an exiled
shadow-weaver who turns bronze sun-screens and drops shutters to move real shadows across the floor, tilts
heliograph mirrors to throw sunbeams that blind the wardens, and steps through the shade itself. The shadows you
weave hide you, but the gears grind loud enough to be heard and a beam lights you up as well as them.

![The Heliograph Terrace: two mirror beams dazzle Gnomon and Brisa while the weaver, in shade at the tower door, aims a weave deeper into the dark](screenshots/01-terrace-two-guards-dazzled-weave-aimed.jpg)

## The game

- **Seven handcrafted missions** across the districts of Orrery, each teaching one new idea: sun-screens, shutters
  and machine noise, sweeping beams and sentinels, lamplighters, guards who call each other, heliograph mirrors,
  and a finale with two light-cores and one way out. Missions unlock in order; your best rank and score are saved.
- **The shadow weave (Q).** Hold Q to see a thread to the cursor, release to step along it: silent, up to about
  four tiles, but only onto shaded floor and never through a wall or screen. Two threads per mission; a spent
  thread re-spins after six seconds of rest in deep shadow.
- **Heliograph mirrors (E).** Tilting a mirror swings its sunbeam. The beam stops at walls and screens, lights the
  floor it crosses, and dazzles any guard in it: blind for 4.5 seconds, then shading his eyes for six. A guard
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
- **Sound.** Footsteps are louder on grates and tile than on carpet, sneaking is quiet and sprinting is loud;
  walls muffle sound and working gears mask it. Turning a screen grinds and can draw a guard.
- **Three tools:** a pebble that clatters where it lands, a chime decoy that rings after a delay, and a shade veil
  that blooms a pool of shadow for nine seconds.
- **Four kinds of guard, four silhouettes:** the warden's halberd, the lamplighter's lantern pole, the sentinel's
  spear and plume, the listener's brass ear-horns. A dazzled guard throws an arm across his eyes.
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
| E | turn a sun-screen, tilt a mirror, work a shutter, hide in an alcove |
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
finishes every mission unseen through the real simulation:

```sh
node --test tests/*.test.mjs
```

## Code

Plain ES modules and Canvas 2D, no libraries, a fixed 60 Hz simulation. `game/src/` is split by job: `geometry/`
and `lighting/` (visibility polygons and exposure), `perception/` (vision, hearing, suspicion), `ai/` (the guard
state machine and one file per state), `navigation/` (A*), `world/` and `world/devices/` (screens, shutters,
lamps, mirrors), `abilities/` (the shadow weave), `tools/`, `missions/`
(one file per level), `render/`, `ui/` and `ui/screens/`, `audio/` (WebAudio synthesis, no sound files) and
`progression/` (the save).

---

<sub>Entered on [make.fun](https://make.fun/?ref=Z1s7h5w8&utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
