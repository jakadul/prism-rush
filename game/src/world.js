// The game state and its fixed-step update. One call to stepWorld advances play by 1/60 s.

import { ARENA, STEP, WAVE } from './config.js';
import { makeRng } from './rng.js';
import { makePlayer, updatePlayer } from './player.js';
import { updateEnemy } from './enemies.js';
import { updateBolts } from './bullets.js';
import { resolveLight, updateLight } from './refraction.js';
import { startWave, updateWaves, waveIsOver, isBossWave } from './waves.js';
import { updatePickups } from './pickups.js';
import { resolvePlayerContacts, resolvePulse, sweepDead } from './combat.js';
import { awardBonus, makeScore, tickHeat } from './scoring.js';
import { floater, updateEffects } from './particles.js';
import { sfx } from './audio.js';

export function createWorld(seed, best = 0) {
  return {
    mode: 'title', seed, best, time: 0,
    rng: makeRng(seed), fx: makeRng(seed ^ 0x9e3779b9),
    player: makePlayer(), stats: makeScore(),
    enemies: [], warnings: [], shots: [], rays: [], flashes: [], bolts: [], pickups: [], particles: [], rings: [], floaters: [],
    shakeAmount: 0, pulseEvent: false,
    wave: 0, queue: [], spawnTimer: 0, waveState: 'fight', clearTimer: 0, banner: null,
    cause: null, newBest: false,
  };
}

export function beginRun(g) {
  g.mode = 'play';
  g.wave = 0;
  startWave(g);
}

export function stepWorld(g, inp) {
  const dt = STEP;
  g.time += dt;
  if (g.banner) { g.banner.life -= dt; if (g.banner.life <= 0) g.banner = null; }
  updateEffects(g, dt);
  if (g.mode !== 'play') return;

  updatePlayer(g, inp, dt);
  for (const e of g.enemies) updateEnemy(g, e, dt);
  updateLight(g, dt);
  updateBolts(g, dt);
  updateWaves(g, dt);
  updatePickups(g, dt);
  tickHeat(g.stats, dt);

  resolveLight(g);
  resolvePulse(g);
  resolvePlayerContacts(g);
  sweepDead(g);

  if (waveIsOver(g)) finishWave(g);
  if (g.mode === 'over') endRun(g);
}

function finishWave(g) {
  const flawless = g.player.flawless;
  const bonus = g.wave * WAVE.clearBonus + (flawless ? g.wave * WAVE.flawlessBonus : 0);
  awardBonus(g.stats, bonus);
  g.waveState = 'clear';
  g.clearTimer = WAVE.clearBanner;
  g.banner = { text: flawless ? `WAVE ${g.wave} CLEAR  FLAWLESS +${bonus}` : `WAVE ${g.wave} CLEAR  +${bonus}`, life: WAVE.clearBanner, max: WAVE.clearBanner };
  floater(g, ARENA.x + ARENA.w / 2, ARENA.y + ARENA.h / 2 + 40, flawless ? 'NO DAMAGE BONUS' : 'WAVE BONUS', '#6dff8f', true);
  // Beating a boss refills the safety net: one shield, and the heat holds so the multiplier survives the break.
  if (isBossWave(g.wave)) {
    g.player.shield = Math.max(g.player.shield, 1);
    g.stats.idle = 0;
  }
}

function endRun(g) {
  g.newBest = g.stats.score > g.best;
  if (g.newBest) g.best = g.stats.score;
  g.overAt = g.time;
  sfx('over');
}
