// Wave planning: what spawns, where it is announced, and when a wave is over.

import { ARENA, ENEMY_SPECS, WAVE } from './config.js';
import { dist } from './geometry.js';
import { makeEnemy } from './enemies.js';
import { rollHue } from './spectrum.js';
import { sfx } from './audio.js';

const UNLOCK = { blot: 1, streak: 2, umbra: 3, veil: 3, gloom: 4 };

export function isBossWave(wave) {
  return wave % WAVE.bossEvery === 0;
}

// The shopping list for a wave: types, in the order they arrive, paid for out of a budget.
export function planWave(g, wave) {
  const queue = [];
  if (isBossWave(wave)) {
    queue.push('eclipse');
    for (let i = 0; i < 4; i++) queue.push('blot');
    return queue;
  }
  let budget = WAVE.baseBudget + WAVE.budgetPerWave * wave;
  const available = Object.keys(UNLOCK).filter((t) => UNLOCK[t] <= wave);
  while (budget > 0) {
    const type = g.rng.pick(available);
    const cost = ENEMY_SPECS[type].cost;
    if (cost > budget && type !== 'blot') continue;
    queue.push(type);
    budget -= cost;
  }
  return queue;
}

function spawnPoint(g, type) {
  if (type === 'eclipse') return { x: ARENA.x + ARENA.w / 2, y: ARENA.y - 60 };
  for (let tries = 0; tries < 20; tries++) {
    const p = { x: g.rng.range(ARENA.x + 40, ARENA.x + ARENA.w - 40), y: g.rng.range(ARENA.y + 40, ARENA.y + ARENA.h - 40) };
    if (dist(p, g.player) > 230) return p;
  }
  return { x: ARENA.x + 60, y: ARENA.y + 60 };
}

export function startWave(g) {
  g.wave++;
  g.queue = planWave(g, g.wave);
  g.spawnTimer = 0.8;
  g.waveHit = false;
  g.waveState = 'fight';
  g.banner = { text: isBossWave(g.wave) ? `WAVE ${g.wave}  BOSS` : `WAVE ${g.wave}`, life: 1.8, max: 1.8 };
  g.player.flawless = true;
  sfx('wave');
}

export function updateWaves(g, dt) {
  if (g.waveState === 'clear') {
    g.clearTimer -= dt;
    if (g.clearTimer <= 0) startWave(g);
    return;
  }
  // Warnings turn into enemies once their timer runs out.
  for (const w of g.warnings) {
    w.life -= dt;
    if (w.life <= 0) g.enemies.push(makeEnemy(w.type, w.x, w.y, g.wave, w.hue));
  }
  g.warnings = g.warnings.filter((w) => w.life > 0);

  const crowd = g.enemies.length + g.warnings.length;
  const crowdLimit = 6 + g.wave * 1.6;
  g.spawnTimer -= dt;
  if (g.queue.length > 0 && g.spawnTimer <= 0 && crowd < crowdLimit) {
    const type = g.queue.shift();
    const p = spawnPoint(g, type);
    g.warnings.push({ type, hue: rollHue(g), x: p.x, y: p.y, life: type === 'eclipse' ? 0.4 : WAVE.warnTime });
    g.spawnTimer = Math.max(0.25, 1.2 - g.wave * 0.07);
  }
}

export function waveIsOver(g) {
  return g.waveState === 'fight' && g.queue.length === 0 && g.warnings.length === 0 && g.enemies.length === 0;
}
