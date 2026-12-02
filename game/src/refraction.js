// Light: white shots, the moment they split into red / green / blue rays, and which shade each ray can break.

import { ARENA, LIGHT } from './config.js';
import { insideArena, touching } from './geometry.js';
import { RAY_ORDER, eclipseHue } from './spectrum.js';
import { burst, ring } from './particles.js';
import { hurtEnemy } from './combat.js';
import { sfx } from './audio.js';

// One beam = one white shot and every ray it splits into. Kills by its rays build the beam's chain.
export const makeBeam = () => ({ chain: 0 });

// A veil lets white light pass while any other shade is left to split it on; a lone veil turns solid.
export function veilIsSolid(g) {
  return g.queue.length === 0 && g.warnings.length === 0 && g.enemies.every((x) => x.type === 'veil' || x.hp <= 0);
}

// Does light of this hue break this shade? White (hue null) hurts everything but a see-through veil.
export function lightHurts(g, e, hue) {
  if (!hue) return e.type !== 'veil' || veilIsSolid(g);
  if (e.type === 'eclipse') return hue === eclipseHue(e);
  return e.hue === hue;
}

function split(g, shot, e) {
  const heading = Math.atan2(shot.vy, shot.vx);
  const sx = e.x - Math.cos(heading) * e.r * 0.3;
  const sy = e.y - Math.sin(heading) * e.r * 0.3;
  for (const { hue, bend } of RAY_ORDER) {
    const a = heading + bend * LIGHT.raySpread;
    g.rays.push({
      x: sx, y: sy, ox: sx, oy: sy, r: 4, hue, beam: shot.beam, from: e,
      vx: Math.cos(a) * LIGHT.raySpeed, vy: Math.sin(a) * LIGHT.raySpeed, life: LIGHT.rayLife, max: LIGHT.rayLife,
    });
  }
  ring(g, sx, sy, '#ffffff', 26, 0.18);
  g.flashes.push({ x: sx, y: sy, a: heading, life: 0.16, max: 0.16 });
}

export function resolveLight(g) {
  for (const shot of g.shots) {
    for (const e of g.enemies) {
      if (e.hp <= 0 || !touching(shot, e) || !lightHurts(g, e, null)) continue;
      shot.life = 0;
      split(g, shot, e);
      hurtEnemy(g, e, LIGHT.whiteDamage, { beam: shot.beam, hue: null });
      break;
    }
  }
  for (const ray of g.rays) {
    if (ray.life <= 0) continue;
    for (const e of g.enemies) {
      if (e === ray.from || e.hp <= 0 || !touching(ray, e)) continue;
      if (!lightHurts(g, e, ray.hue)) {
        // The wrong hue soaks into the shade: the ray stops and nothing breaks.
        ray.life = 0;
        burst(g, ray.x, ray.y, '#3a3160', 3, 60, 0.25);
        break;
      }
      ray.from = e;
      const damage = e.type === 'eclipse' ? LIGHT.eclipseRayDamage : LIGHT.rayDamage;
      hurtEnemy(g, e, damage, { beam: ray.beam, hue: ray.hue });
      sfx('ray');
    }
  }
}

export function updateLight(g, dt) {
  for (const s of g.shots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
  }
  g.shots = g.shots.filter((s) => s.life > 0 && insideArena(s, ARENA, 6));
  for (const r of g.rays) {
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.life -= dt;
  }
  g.rays = g.rays.filter((r) => r.life > 0 && insideArena(r, ARENA, 4));
  for (const f of g.flashes) f.life -= dt;
  g.flashes = g.flashes.filter((f) => f.life > 0);
}
