// An autopilot that produces the same input frame a person would. It plays the screenshot scenes.

import { ARENA, PLAYER } from './config.js';
import { dist } from './geometry.js';
import { lightHurts } from './refraction.js';

function nearest(list, from) {
  let best = null;
  let bestD = Infinity;
  for (const item of list) {
    const d = dist(item, from);
    if (d < bestD) { best = item; bestD = d; }
  }
  return best;
}

export function botInput(g, skill = 1) {
  const p = g.player;
  let mx = 0;
  let my = 0;
  // Aim at the nearest shade white light can hit; a see-through veil is left for the rays.
  const target = nearest(g.enemies.filter((e) => lightHurts(g, e, null)), p) || nearest(g.enemies, p);

  // Keep a medium distance from the target, so kills happen inside the close-kill range.
  if (target) {
    const d = dist(target, p);
    const want = 130;
    const dx = (target.x - p.x) / d;
    const dy = (target.y - p.y) / d;
    const push = d > want + 30 ? 1 : d < want - 30 ? -1 : 0;
    mx += dx * push + -dy * 0.7;
    my += dy * push + dx * 0.7;
  }
  // Steer away from nearby bolts and bodies.
  for (const b of g.bolts) {
    const d = dist(b, p);
    if (d < 70) { mx += ((p.x - b.x) / d) * (95 / d); my += ((p.y - b.y) / d) * (95 / d); }
  }
  for (const e of g.enemies) {
    const d = dist(e, p);
    if (d < e.r + 70) { mx += ((p.x - e.x) / d) * 2; my += ((p.y - e.y) / d) * 2; }
  }
  // Stay off the walls.
  const cx = ARENA.x + ARENA.w / 2;
  const cy = ARENA.y + ARENA.h / 2;
  if (p.x < ARENA.x + 70 || p.x > ARENA.x + ARENA.w - 70) mx += (cx - p.x) / 200;
  if (p.y < ARENA.y + 70 || p.y > ARENA.y + ARENA.h - 70) my += (cy - p.y) / 200;

  const danger = g.bolts.some((b) => dist(b, p) < 45) || g.enemies.some((e) => dist(e, p) < e.r + 35);
  const crowded = g.enemies.length + g.bolts.length > 5;
  return {
    mx, my,
    aimX: target ? target.x + Math.sin(g.time * 7) * 26 : cx,
    aimY: target ? target.y + Math.cos(g.time * 5) * 26 : cy,
    fire: true,
    dash: danger && skill > 0.5 && p.dashCooldown === 0,
    pulse: crowded && p.pulseCharge >= PLAYER.pulseMax,
  };
}
