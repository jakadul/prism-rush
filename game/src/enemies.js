// Enemy creation and per-type behaviour. Each type is one function with one idea.

import { ENEMY_SPECS, ARENA, WAVE } from './config.js';
import { angleTo, dist, keepInArena, lerp } from './geometry.js';
import { fireFan, fireRing, fireAimed } from './bullets.js';

export function makeEnemy(type, x, y, wave) {
  const spec = ENEMY_SPECS[type];
  const hpBoost = type === 'warden' ? Math.floor(wave / WAVE.bossEvery - 1) * 45 : 0;
  return {
    type, x, y, r: spec.radius, hp: spec.hp + hpBoost, maxHp: spec.hp + hpBoost,
    vx: 0, vy: 0, timer: 0, phase: 0, hurt: 0, spin: 0, wave,
    // A darter or gunner starts with a short delay so a fresh spawn never shoots at once.
    state: type === 'darter' ? 'aim' : 'move', cooldown: 1.2,
  };
}

const BEHAVIOUR = { drifter: steerHome, shard: steerHome, darter: steerDarter, splitter: steerHome, gunner: steerGunner, warden: steerWarden };

export function updateEnemy(g, e, dt) {
  e.hurt = Math.max(0, e.hurt - dt);
  e.spin += dt * (e.type === 'splitter' ? 2 : 1);
  BEHAVIOUR[e.type](g, e, dt);
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  if (e.type !== 'warden') keepInArena(e, ARENA);
}

function homeSpeed(e) {
  const base = ENEMY_SPECS[e.type].speed;
  return Math.min(base * 2.4, base + e.wave * 6);
}

function steerHome(g, e) {
  const a = angleTo(e, g.player);
  const s = homeSpeed(e);
  e.vx = lerp(e.vx, Math.cos(a) * s, 0.05);
  e.vy = lerp(e.vy, Math.sin(a) * s, 0.05);
}

// Darter: stands still while a red line shows where it will go, then charges along it.
function steerDarter(g, e, dt) {
  e.timer += dt;
  if (e.state === 'aim') {
    e.vx = 0; e.vy = 0;
    e.aimAngle = angleTo(e, g.player);
    if (e.timer > Math.max(0.4, 0.9 - e.wave * 0.03)) { e.state = 'charge'; e.timer = 0; }
  } else if (e.state === 'charge') {
    e.vx = Math.cos(e.aimAngle) * ENEMY_SPECS.darter.speed;
    e.vy = Math.sin(e.aimAngle) * ENEMY_SPECS.darter.speed;
    if (e.timer > 0.55) { e.state = 'rest'; e.timer = 0; }
  } else {
    e.vx *= 0.9; e.vy *= 0.9;
    if (e.timer > 0.5) { e.state = 'aim'; e.timer = 0; }
  }
}

// Gunner: holds a ring around the player and fires a fan of three bolts.
function steerGunner(g, e, dt) {
  const d = dist(e, g.player);
  const a = angleTo(e, g.player);
  const toward = d > 300 ? 1 : d < 210 ? -1 : 0;
  const side = e.wave % 2 === 0 ? 1 : -1;
  e.vx = lerp(e.vx, Math.cos(a) * 80 * toward + Math.cos(a + Math.PI / 2) * 55 * side, 0.06);
  e.vy = lerp(e.vy, Math.sin(a) * 80 * toward + Math.sin(a + Math.PI / 2) * 55 * side, 0.06);
  e.cooldown -= dt;
  if (e.cooldown <= 0) {
    e.cooldown = Math.max(0.9, 2.5 - e.wave * 0.11);
    fireFan(g, e, a, e.wave >= 9 ? 5 : 3, 0.28, 200 + e.wave * 7);
  }
}

// Warden: the boss. Drifts along the top, runs three attacks that change as it loses health.
function steerWarden(g, e, dt) {
  e.phase += dt;
  const targetX = ARENA.x + ARENA.w / 2 + Math.sin(e.phase * 0.5) * 300;
  const targetY = ARENA.y + 130 + Math.sin(e.phase * 0.9) * 40;
  e.vx = (targetX - e.x) * 1.2;
  e.vy = (targetY - e.y) * 1.2;
  const rage = e.hp < e.maxHp * 0.5;
  e.cooldown -= dt;
  if (e.cooldown > 0) return;
  e.attack = ((e.attack ?? -1) + 1) % 3;
  if (e.attack === 0) {
    e.cooldown = rage ? 1.1 : 1.6;
    fireRing(g, e, rage ? 22 : 16, 150, e.phase);
  } else if (e.attack === 1) {
    e.cooldown = rage ? 1.0 : 1.5;
    fireFan(g, e, angleTo(e, g.player), rage ? 7 : 5, 0.3, 230);
  } else {
    e.cooldown = 0.9;
    for (let i = 0; i < (rage ? 6 : 3); i++) fireAimed(g, e, angleTo(e, g.player) + (i - 1) * 0.08, 260 + i * 25);
  }
}
