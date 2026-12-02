# prism-rush

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/jakadul/prism-rush/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/jakadul/prism-rush/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Prism Rush** is a single-screen arena shooter for keyboard and mouse. One rule: shoot close. A kill inside
150 px pays double, grazing an enemy bolt pays and charges the pulse blast, and a streak of kills builds a
multiplier up to x8 that one hit wipes out.

- Score on top, lives in the corner, wave number top left, multiplier / pulse / dash meters below the arena.
- Enemies: Drifter (homes in), Darter (telegraphs a charge line), Splitter (breaks into shards), Gunner
  (fan of three or five bolts), and the Warden boss every fifth wave.
- Pickups: shield, triple shot, extra life from the boss. A wave cleared without a hit pays 1000 x wave.
- Game over shows the final score, wave, kills, best multiplier, grazes and exactly what destroyed you; R or
  a click restarts at once. All sound is synthesised in the browser.

Controls: WASD move, mouse aim, hold click or Space to fire, Shift dash, E or right-click pulse, P pause, M mute.

Source map (`game/src`): `config.js` tuning, `world.js` state and step, `player.js`, `enemies.js`, `bullets.js`,
`waves.js`, `pickups.js`, `combat.js` hits and kills, `scoring.js` heat and multiplier, `sprites.js` / `render.js` /
`hud.js` / `screens.js` drawing, `audio.js` sound, `input.js`, `bot.js` + `shots.js` autopilot scenes for screenshots.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the hand-in (`game/`, `screenshots/`, `dossier.json`).
`python3 tools/take_shots.py` retakes the screenshots by playing the game with the autopilot.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
