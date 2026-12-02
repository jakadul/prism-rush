// Screenshot scenes (?shot=title|play|boss|over&seed=N). Each one plays the real game with the autopilot
// until a moment worth capturing, then leaves the canvas as it is. The page sets window.__shotReady.

import { STEP } from './config.js';
import { createWorld, beginRun, stepWorld } from './world.js';
import { botInput } from './bot.js';

const SECONDS = 60 * 60;

function runUntil(g, done, { keepAlive = false, fire = true } = {}) {
  for (let i = 0; i < SECONDS * 4; i++) {
    const inp = botInput(g);
    inp.fire = inp.fire && fire;
    if (keepAlive && g.player.lives < 2 && g.mode === 'play') g.player.lives = 2;
    stepWorld(g, inp);
    if (g.mode === 'over' || done(g)) break;
  }
}

export function buildScene(name, seed) {
  const g = createWorld(seed, 48250);
  if (name === 'title') {
    for (let i = 0; i < 75; i++) stepWorld(g, botInput(g));
    return g;
  }
  beginRun(g);
  if (name === 'play') {
    runUntil(g, (w) => w.wave === 4 && !w.banner && w.enemies.length >= 5 && w.bolts.length >= 5 && w.stats.heat >= 2.5);
  } else if (name === 'boss') {
    runUntil(g, (w) => w.wave === 5 && w.enemies.some((e) => e.type === 'warden' && e.hp < e.maxHp * 0.75) && w.bolts.length >= 10, { keepAlive: true });
  } else if (name === 'over') {
    runUntil(g, (w) => w.wave >= 6 && !w.banner && w.enemies.length >= 4);
    runUntil(g, () => false, { fire: false });
    for (let i = 0; i < 60; i++) stepWorld(g, botInput(g));
  }
  return g;
}

export const shotParams = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has('shot') ? { name: q.get('shot'), seed: Number(q.get('seed') || 1) } : null;
};

export const STEP_SECONDS = STEP;
