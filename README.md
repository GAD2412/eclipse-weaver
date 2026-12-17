# eclipse-weaver

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/GAD2412/eclipse-weaver/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

ECLIPSE WEAVER is a top-down stealth game set in Orrery City, a place lit by brass sun-lamps. You play an exiled
shadow-weaver who turns bronze sun-screens and drops shutters to move real shadows across the floor: the shadows
you weave hide you from the wardens, but the gears grind loud enough to be heard.

## Run it

```sh
node serve.ts   # then open http://localhost:8080 in desktop Chrome
```

Hand-in (writes game/, screenshots/ and dossier.json to `out/`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests (Node 22.18+):

```sh
node --test tests/
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=Z1s7h5w8&utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
