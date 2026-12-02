// The player's prism: movement, aimed white light, dash and the spectrum burst.

import { PLAYER, ARENA } from './config.js';
import { keepInArena, normalise } from './geometry.js';
import { sfx } from './audio.js';
import { burst, ring } from './particles.js';
import { makeBeam } from './refraction.js';

export function makePlayer() {
  return {
    x: ARENA.x + ARENA.w / 2, y: ARENA.y + ARENA.h / 2, r: PLAYER.radius,
    vx: 0, vy: 0, aim: 0,
    lives: PLAYER.lives, shield: 0, invuln: 0,
    fireTimer: 0, dashTimer: 0, dashCooldown: 0, dashDir: { x: 0, y: 0 },
    pulseCharge: 0, pulseAnim: 0, overdrive: 0, flawless: true,
  };
}

export function updatePlayer(g, inp, dt) {
  const p = g.player;
  p.invuln = Math.max(0, p.invuln - dt);
  p.overdrive = Math.max(0, p.overdrive - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.pulseAnim = Math.max(0, p.pulseAnim - dt);
  p.aim = Math.atan2(inp.aimY - p.y, inp.aimX - p.x);

  const dir = normalise(inp.mx, inp.my);
  if (inp.dash && p.dashCooldown === 0 && p.dashTimer === 0) startDash(g, dir);

  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    p.x += p.dashDir.x * PLAYER.dashSpeed * dt;
    p.y += p.dashDir.y * PLAYER.dashSpeed * dt;
    if (g.fx.next() < 0.7) burst(g, p.x, p.y, '#e9f6ff', 1, 40, 0.3);
  } else {
    p.x += dir.x * PLAYER.speed * dt;
    p.y += dir.y * PLAYER.speed * dt;
  }
  keepInArena(p, ARENA);

  p.fireTimer -= dt;
  if (inp.fire && p.fireTimer <= 0) fire(g);
  if (inp.pulse && p.pulseCharge >= PLAYER.pulseMax) firePulse(g);
}

function startDash(g, dir) {
  const p = g.player;
  const toward = dir.x === 0 && dir.y === 0 ? { x: Math.cos(p.aim), y: Math.sin(p.aim) } : dir;
  p.dashDir = toward;
  p.dashTimer = PLAYER.dashTime;
  p.dashCooldown = PLAYER.dashCooldown;
  p.invuln = Math.max(p.invuln, PLAYER.dashTime + 0.12);
  sfx('dash');
}

function fire(g) {
  const p = g.player;
  p.fireTimer = PLAYER.fireEvery;
  const spread = p.overdrive > 0 ? [-0.2, 0, 0.2] : [0];
  for (const offset of spread) {
    const a = p.aim + offset;
    g.shots.push({
      x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, r: 4,
      vx: Math.cos(a) * PLAYER.shotSpeed, vy: Math.sin(a) * PLAYER.shotSpeed, life: PLAYER.shotLife, beam: makeBeam(),
    });
  }
  sfx('shoot');
}

function firePulse(g) {
  const p = g.player;
  p.pulseCharge = 0;
  p.pulseAnim = 0.45;
  g.pulseEvent = true;
  ring(g, p.x, p.y, '#c9b6ff', PLAYER.pulseRadius, 0.45);
  burst(g, p.x, p.y, '#c9b6ff', 30, 360, 0.6);
  sfx('pulse');
}

export function chargePulse(g, amount) {
  const p = g.player;
  p.pulseCharge = Math.min(PLAYER.pulseMax, p.pulseCharge + amount);
}
