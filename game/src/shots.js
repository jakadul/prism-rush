// Screenshot scenes (?shot=title|play|boss|over&seed=N). Each one plays the real game with the autopilot
// until a moment worth capturing, then leaves the canvas as it is. The page sets window.__shotReady.

import { STEP } from './config.js';
import { createWorld, beginRun, stepWorld } from './world.js';
import { botInput } from './bot.js';

const SECONDS = 60 * 60;

function runUntil(g, done, { keepAlive = false, fire = true } = {}) {
  g.sceneHit = false;
  for (let i = 0; i < SECONDS * 4; i++) {
    const inp = botInput(g, fire ? 1 : 0);
    // With fire off the pilot also lets go of the stick: the run ends the way an idle player's would.
    if (!fire) { inp.fire = false; inp.mx = 0; inp.my = 0; inp.pulse = false; }
    if (keepAlive && g.player.lives < 2 && g.mode === 'play') g.player.lives = 2;
    stepWorld(g, inp);
    if (done(g)) { g.sceneHit = true; break; }
    if (g.mode === 'over') break;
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
    // The cover: a crowded mid-run wave with all three hues on screen and a prism chain paying out.
    runUntil(g, (w) => w.wave >= 15 && !w.banner && w.enemies.length >= 8 && w.rays.length >= 10 && w.bolts.length >= 4
      && w.stats.heat >= 3 && new Set(w.enemies.map((e) => e.hue)).size === 3
      && w.floaters.some((f) => /PRISM x[3-9]/.test(f.text))
      && w.floaters.every((f) => Math.abs(f.x - w.player.x) > 120 || Math.abs(f.y - w.player.y) > 34));
  } else if (name === 'boss') {
    runUntil(g, (w) => w.wave === 5 && w.enemies.some((e) => e.type === 'eclipse' && e.hp < e.maxHp * 0.75
      && w.bolts.every((b) => Math.hypot(b.x - e.x, b.y - e.y) > e.r * 1.8)) && w.bolts.length >= 10 && w.rays.length >= 4, { keepAlive: true });
  } else if (name === 'over') {
    runUntil(g, (w) => w.wave >= 11 && !w.banner && w.enemies.length >= 4);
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
