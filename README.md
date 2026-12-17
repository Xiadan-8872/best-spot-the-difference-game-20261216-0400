# lantern-twins

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Xiadan-8872/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Xiadan-8872/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Lantern Twins** — a spot-the-difference hunt. Every scene exists twice: an
original and its twin, but the twin has quietly changed a few things. A boat
repainted, a cat gone, a lantern with one stripe too many. Click either
picture where they differ and find them all before the lanterns burn down.

Five hand-built procedural scenes (Harbor Dawn, Market Street, Forest Camp,
Observatory Hill, Tea Garden), eight levels of rising difficulty — more
differences, less time, subtler changes. Combo scoring, three hints per
level, a magnifier lens, wrong clicks cost five seconds, and every sound is
synthesised live with WebAudio. No libraries, no network, no build step:
the whole game is plain canvas and ES modules under `game/`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, HUD and styles
- `game/src/scenes.js` — the five scenes and the difference-mutation engine
- `game/src/shapes.js` — vector painters for every object in every scene
- `game/src/main.js` — game state, input, rendering loop, screens
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/random.js` — seeded RNG (boards are reproducible from a seed)
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier
- `screenshots/` — renders of the game itself (`shots.json` pins the states)

---

<sub>Entered on [make.fun](https://make.fun/?ref=2bdkx0kf&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
