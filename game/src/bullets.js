// Enemy bolts: spawners for the three patterns and the per-step update.

import { ARENA } from './config.js';
import { insideArena } from './geometry.js';
import { sfx } from './audio.js';

function spawnBolt(g, from, angle, speed, source) {
  g.bolts.push({
    x: from.x + Math.cos(angle) * (from.r + 4), y: from.y + Math.sin(angle) * (from.r + 4), r: 5,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, grazed: false, source,
  });
}

export function fireAimed(g, from, angle, speed) {
  spawnBolt(g, from, angle, speed, from.type);
}

export function fireFan(g, from, centre, count, spread, speed) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1) - 0.5;
    spawnBolt(g, from, centre + t * spread * (count - 1), speed, from.type);
  }
  sfx('warn');
}

export function fireRing(g, from, count, speed, twist) {
  for (let i = 0; i < count; i++) spawnBolt(g, from, twist + (i / count) * Math.PI * 2, speed, from.type);
  sfx('warn');
}

export function updateBolts(g, dt) {
  for (const b of g.bolts) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
  g.bolts = g.bolts.filter((b) => insideArena(b, ARENA, 20));
}

export function updateShots(g, dt) {
  for (const s of g.shots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
  }
  g.shots = g.shots.filter((s) => s.life > 0 && insideArena(s, ARENA, 6));
}
