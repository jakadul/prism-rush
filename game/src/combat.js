// Everything that hurts something: shots on enemies, bolts and bodies on the player, kills, the pulse blast.

import { ENEMY_SPECS, PLAYER, POINTS } from './config.js';
import { dist, touching } from './geometry.js';
import { awardBulletCleared, awardGraze, awardKill, dropHeat, multiplier } from './scoring.js';
import { burst, floater, ring, shake } from './particles.js';
import { chargePulse } from './player.js';
import { makeEnemy } from './enemies.js';
import { maybeDrop } from './pickups.js';
import { sfx } from './audio.js';

export function resolveShots(g) {
  for (const shot of g.shots) {
    for (const e of g.enemies) {
      if (e.hp <= 0 || !touching(shot, e)) continue;
      shot.life = 0;
      hurtEnemy(g, e, 1);
      break;
    }
  }
}

function hurtEnemy(g, e, damage) {
  e.hp -= damage;
  e.hurt = 0.1;
  if (e.hp > 0) { sfx('hit'); burst(g, e.x, e.y, ENEMY_SPECS[e.type].color, 2, 120, 0.25); return; }
  killEnemy(g, e);
}

function killEnemy(g, e) {
  const spec = ENEMY_SPECS[e.type];
  const close = dist(e, g.player) < PLAYER.closeKillRange && e.type !== 'warden';
  const points = awardKill(g.stats, spec.points, close);
  floater(g, e.x, e.y - 10, close ? `+${points} CLOSE` : `+${points}`, close ? '#ffc233' : '#f4f6ff', close || e.type === 'warden');
  burst(g, e.x, e.y, spec.color, e.type === 'warden' ? 80 : 14, e.type === 'warden' ? 420 : 220, e.type === 'warden' ? 1.2 : 0.55);
  ring(g, e.x, e.y, spec.color, e.r * 2.4, 0.3);
  sfx(e.type === 'warden' ? 'bigKill' : 'kill');
  if (e.type === 'warden') { shake(g, 14); g.bolts = []; }
  if (close) chargePulse(g, 5);
  chargePulse(g, 2);
  if (e.type === 'splitter') {
    for (const side of [-1, 1]) {
      const shard = makeEnemy('shard', e.x + side * 12, e.y, g.wave);
      shard.vx = side * 160;
      g.enemies.push(shard);
    }
  }
  maybeDrop(g, e);
}

export function resolvePlayerContacts(g) {
  const p = g.player;
  for (const b of g.bolts) {
    const d = dist(b, p);
    if (d < b.r + p.r) {
      b.x = -999;
      hurtPlayer(g, `a ${ENEMY_SPECS[b.source].label} bolt`);
    } else if (!b.grazed && d < PLAYER.grazeRadius + b.r && p.invuln === 0) {
      b.grazed = true;
      const pts = awardGraze(g.stats);
      chargePulse(g, PLAYER.grazeCharge);
      floater(g, p.x, p.y - 22, `GRAZE +${pts}`, '#ff7bf2');
      sfx('graze');
    }
  }
  for (const e of g.enemies) {
    if (e.hp > 0 && touching(e, p)) hurtPlayer(g, `a ${ENEMY_SPECS[e.type].label} collision`);
  }
}

export function hurtPlayer(g, cause) {
  const p = g.player;
  if (p.invuln > 0 || g.mode !== 'play') return;
  p.flawless = false;
  if (p.shield > 0) {
    p.shield--;
    p.invuln = 1;
    ring(g, p.x, p.y, '#4db8ff', 80, 0.4);
    floater(g, p.x, p.y - 22, 'SHIELD BROKEN', '#4db8ff', true);
    sfx('hurt');
    return;
  }
  p.lives--;
  p.invuln = PLAYER.invulnerable;
  dropHeat(g.stats);
  g.cause = { text: cause, wave: g.wave };
  g.bolts = g.bolts.filter((b) => dist(b, p) > 150);
  burst(g, p.x, p.y, '#35f2ff', 36, 340, 0.8);
  ring(g, p.x, p.y, '#ff4d6d', 150, 0.5);
  shake(g, 12);
  sfx('hurt');
  if (p.lives <= 0) g.mode = 'over';
}

// The pulse hits everything in range hard and turns enemy bolts into points.
export function resolvePulse(g) {
  if (!g.pulseEvent) return;
  g.pulseEvent = false;
  const p = g.player;
  for (const e of g.enemies) {
    if (e.hp > 0 && dist(e, p) < PLAYER.pulseRadius + e.r) hurtEnemy(g, e, PLAYER.pulseDamage);
  }
  const cleared = g.bolts.filter((b) => dist(b, p) < PLAYER.pulseRadius);
  let total = 0;
  for (const b of cleared) {
    total += awardBulletCleared(g.stats);
    burst(g, b.x, b.y, '#ff7bf2', 2, 90, 0.3);
  }
  if (cleared.length > 0) floater(g, p.x, p.y - 34, `${cleared.length} BOLTS +${total}`, '#ff7bf2', true);
  g.bolts = g.bolts.filter((b) => dist(b, p) >= PLAYER.pulseRadius);
  shake(g, 6);
}

export function sweepDead(g) {
  g.enemies = g.enemies.filter((e) => e.hp > 0);
}

export const pointsPreview = (g, base) => base * multiplier(g.stats) * POINTS.closeMultiplier;
