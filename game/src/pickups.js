// Drops from broken shades: a lens shield, a wide beam and (from the boss) an extra life.

import { PLAYER } from './config.js';
import { dist } from './geometry.js';
import { sfx } from './audio.js';
import { floater, ring } from './particles.js';

const KINDS = {
  shield: { color: '#9fe7ff', letter: 'L', text: 'LENS SHIELD' },
  overdrive: { color: '#ffffff', letter: 'W', text: 'WIDE BEAM' },
  life: { color: '#6dff8f', letter: '+', text: 'EXTRA LIFE' },
};

export const pickupLook = (kind) => KINDS[kind];

export function maybeDrop(g, enemy) {
  if (enemy.type === 'eclipse') {
    g.pickups.push({ kind: 'life', x: enemy.x, y: enemy.y, r: 13, life: 14 });
    return;
  }
  if (enemy.type === 'mote' || g.rng.next() > 0.1) return;
  g.pickups.push({ kind: g.rng.next() < 0.5 ? 'shield' : 'overdrive', x: enemy.x, y: enemy.y, r: 12, life: 9 });
}

export function updatePickups(g, dt) {
  const p = g.player;
  for (const k of g.pickups) {
    k.life -= dt;
    if (dist(k, p) < k.r + p.r + 6) {
      k.life = 0;
      collect(g, k.kind);
    }
  }
  g.pickups = g.pickups.filter((k) => k.life > 0);
}

function collect(g, kind) {
  const p = g.player;
  if (kind === 'shield') p.shield = Math.min(2, p.shield + 1);
  if (kind === 'overdrive') p.overdrive = PLAYER.overdriveTime;
  if (kind === 'life') p.lives = Math.min(5, p.lives + 1);
  floater(g, p.x, p.y - 20, KINDS[kind].text, KINDS[kind].color, true);
  ring(g, p.x, p.y, KINDS[kind].color, 60, 0.4);
  sfx('pickup');
}
