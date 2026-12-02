// Draws one frame of the world: arena, actors, effects. The HUD and the full-screen panels live elsewhere.

import { ARENA, COLORS, H, W } from './config.js';
import { drawBolt, drawEnemy, drawPickup, drawPlayer, drawShot, drawWarning } from './sprites.js';
import { drawHud } from './hud.js';
import { drawBanner } from './screens.js';

function drawArena(ctx, time) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = ARENA.x; x <= ARENA.x + ARENA.w; x += 58) { ctx.moveTo(x, ARENA.y); ctx.lineTo(x, ARENA.y + ARENA.h); }
  for (let y = ARENA.y; y <= ARENA.y + ARENA.h; y += 54) { ctx.moveTo(ARENA.x, y); ctx.lineTo(ARENA.x + ARENA.w, y); }
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = COLORS.wall;
  ctx.shadowBlur = 12 + Math.sin(time * 3) * 4;
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.wall;
  ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.restore();
}

function drawEffects(ctx, g) {
  for (const r of g.rings) {
    const t = 1 - r.life / r.max;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius * t, 0, Math.PI * 2);
    ctx.lineWidth = 4 * (1 - t) + 1;
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = 1 - t;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.min(1, (f.life / f.max) * 1.6);
    ctx.font = f.big ? 'bold 22px monospace' : 'bold 17px monospace';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#050510';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function renderWorld(ctx, g) {
  ctx.save();
  if (g.shakeAmount > 0) ctx.translate((g.fx.next() - 0.5) * g.shakeAmount, (g.fx.next() - 0.5) * g.shakeAmount);
  drawArena(ctx, g.time);
  for (const k of g.pickups) drawPickup(ctx, k, g.time);
  for (const w of g.warnings) drawWarning(ctx, w, g.time);
  for (const e of g.enemies) drawEnemy(ctx, e, g);
  for (const s of g.shots) drawShot(ctx, s);
  for (const b of g.bolts) drawBolt(ctx, b);
  if (g.mode !== 'title' && !(g.mode === 'over' && g.player.lives <= 0)) drawPlayer(ctx, g.player, g.time);
  drawEffects(ctx, g);
  drawBanner(ctx, g);
  ctx.restore();
  drawHud(ctx, g);
}
