// Everything that hurts something: damage and kills on shades, ink and bodies on the player, the spectrum burst.

import { COLORS, ENEMY_SPECS, LIGHT, PLAYER, POINTS } from './config.js';
import { dist, touching } from './geometry.js';
import { hueColor, eclipseHue } from './spectrum.js';
import { awardBulletCleared, awardGraze, awardKill, dropHeat, multiplier } from './scoring.js';
import { burst, floater, ring, shake } from './particles.js';
import { chargePulse } from './player.js';
import { makeEnemy } from './enemies.js';
import { maybeDrop } from './pickups.js';
import { sfx } from './audio.js';

// Light (white shots and coloured rays) is resolved in refraction.js; it lands here through hurtEnemy.
export function hurtEnemy(g, e, damage, source = null) {
  e.hp -= damage;
  e.hurt = 0.1;
  if (e.hp > 0) { sfx('hit'); burst(g, e.x, e.y, shadeColor(e), 2, 120, 0.25); return; }
  killEnemy(g, e, source);
}

function killEnemy(g, e, source) {
  const spec = ENEMY_SPECS[e.type];
  const close = dist(e, g.player) < PLAYER.closeKillRange && e.type !== 'eclipse';
  // A kill by a coloured ray raises the chain of the beam it came from: x2, x3 ... on the points.
  let chain = 0;
  if (source && source.hue && source.beam) {
    source.beam.chain = Math.min(LIGHT.chainCap, source.beam.chain + 1);
    chain = source.beam.chain;
  }
  const points = awardKill(g.stats, spec.points, close, chain);
  const tag = chain > 0 ? `PRISM x${chain + 1}` : close ? 'CLOSE' : '';
  const color = chain > 0 ? hueColor(source.hue) : close ? COLORS.gold : COLORS.text;
  floater(g, e.x, e.y - 12, tag ? `+${points} ${tag}` : `+${points}`, color, chain > 0 || close || e.type === 'eclipse');
  const big = e.type === 'eclipse';
  burst(g, e.x, e.y, COLORS.ink, big ? 40 : 8, big ? 300 : 160, 0.6);
  burst(g, e.x, e.y, shadeColor(e), big ? 80 : 14, big ? 420 : 220, big ? 1.2 : 0.55);
  ring(g, e.x, e.y, shadeColor(e), e.r * 2.4, 0.3);
  sfx(big ? 'bigKill' : chain > 0 ? 'chain' : 'kill');
  if (big) { shake(g, 14); g.bolts = []; }
  if (close) chargePulse(g, 5);
  if (chain > 0) chargePulse(g, 3 + chain);
  chargePulse(g, 2);
  if (e.type === 'umbra') {
    for (const side of [-1, 1]) {
      const mote = makeEnemy('mote', e.x + side * 12, e.y, g.wave, e.hue);
      mote.vx = side * 160;
      g.enemies.push(mote);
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
      hurtPlayer(g, `a ${ENEMY_SPECS[b.source].label} ink drop`);
    } else if (!b.grazed && d < PLAYER.grazeRadius + b.r && p.invuln === 0) {
      b.grazed = true;
      const pts = awardGraze(g.stats);
      chargePulse(g, PLAYER.grazeCharge);
      floater(g, p.x, p.y - 22, `GRAZE +${pts}`, COLORS.pulse);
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
  burst(g, p.x, p.y, COLORS.glass, 36, 340, 0.8);
  ring(g, p.x, p.y, COLORS.bolt, 150, 0.5);
  shake(g, 12);
  sfx('hurt');
  if (p.lives <= 0) g.mode = 'over';
}

// The spectrum burst hits every shade in range whatever its hue, and turns ink drops into points.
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
    burst(g, b.x, b.y, COLORS.pulse, 2, 90, 0.3);
  }
  if (cleared.length > 0) floater(g, p.x, p.y - 34, `${cleared.length} INK +${total}`, COLORS.pulse, true);
  g.bolts = g.bolts.filter((b) => dist(b, p) >= PLAYER.pulseRadius);
  shake(g, 6);
}

export function sweepDead(g) {
  g.enemies = g.enemies.filter((e) => e.hp > 0);
}

export const pointsPreview = (g, base) => base * multiplier(g.stats) * POINTS.closeMultiplier;

// The colour a shade is drawn and bursts in: its hue, or the boss's current weak hue.
export function shadeColor(e) {
  return hueColor(e.type === 'eclipse' ? eclipseHue(e) : e.hue);
}
