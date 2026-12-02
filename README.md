# prism-rush

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/jakadul/prism-rush/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/jakadul/prism-rush/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Prism Rush** is a single-screen arena shooter for keyboard and mouse about light and ink: the shades are creatures of
coloured glass held in dark lead, and only light glows. You are a glass prism. One rule: **every white shot that hits a shade splits into a red, a green and a blue ray, and a ray only
breaks a shade of its own hue.** Line a red shade up behind a red shade and one shot breaks both. Each ray kill in
the same beam raises the chain (x2, x3 ... on the points), kills inside 150 px pay double, grazing an ink drop pays
and charges the spectrum burst, and a multiplier up to x8 is wiped out by one hit.

- Score on top, lives (prisms) top right, wave number top left, the rule itself next to the score.
- Six shades, each born red, green or blue: Blot (creeps toward you), Streak (aims a dashed line, then charges),
  Umbra (bursts into motes of its own hue), Mote, Gloom (spits fans of ink), Veil (white light passes through it,
  so only a ray from another shade can break it; a lone veil turns solid). Every 5th wave the Eclipse rises: a boss
  whose corona shows the one hue it is weak to, cycling red, green, blue.
- Pickups: lens shield, wide beam (three white shots), extra life from the boss. A wave cleared without a hit pays
  1000 x wave.
- Game over shows the final score, wave, kills, prism kills, best chain, best multiplier and exactly what destroyed
  you; R or a click restarts at once. All sound is synthesised in the browser.

Controls: WASD move, mouse aim, hold click or Space to fire, Shift dash, E or right-click burst, P pause, M mute.

Source map (`game/src`): `config.js` tuning, `spectrum.js` the three hues, `refraction.js` white shots, splitting and
which ray breaks which shade, `world.js` state and step, `player.js`, `enemies.js` the shades, `bullets.js` ink drops,
`waves.js`, `pickups.js`, `combat.js` damage and kills, `scoring.js` heat, chains and multiplier, `backdrop.js` the
crystal floor and spectrum frame, `sprites.js` / `render.js` / `hud.js` / `screens.js` drawing, `audio.js` sound, `input.js`, `bot.js` +
`shots.js` autopilot scenes for screenshots.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the hand-in (`game/`, `screenshots/`, `dossier.json`).
`python3 tools/take_shots.py` retakes the screenshots by playing the game with the autopilot.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
