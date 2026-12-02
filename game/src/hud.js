// The heads-up display: score on top, lives in the corner, wave number, and the meter strip below the arena.

import { ARENA, COLORS, ENEMY_SPECS, H, HEAT, PLAYER, W } from './config.js';
import { multiplier } from './scoring.js';

export const formatScore = (n) => Math.floor(n).toLocaleString('en-US');

function label(ctx, text, x, y, size, color, align = 'left') {
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function bar(ctx, x, y, w, h, fraction, color, back = '#1b1e4a') {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, fraction)), h);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff55';
  ctx.strokeRect(x, y, w, h);
}

function miniShip(ctx, x, y, color) {
  ctx.beginPath();
  ctx.moveTo(x + 12, y);
  ctx.lineTo(x - 9, y + 9);
  ctx.lineTo(x - 4, y);
  ctx.lineTo(x - 9, y - 9);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
}

function drawTopBar(ctx, g) {
  ctx.fillStyle = '#070817';
  ctx.fillRect(0, 0, W, ARENA.y - 4);
  label(ctx, `WAVE ${Math.max(1, g.wave)}`, 18, 34, 30, COLORS.gold);
  label(ctx, `BEST ${formatScore(g.best)}`, 18, 55, 15, COLORS.dim);
  label(ctx, 'SCORE', W / 2, 17, 15, COLORS.dim, 'center');
  label(ctx, formatScore(g.stats.score), W / 2, 53, 40, COLORS.text, 'center');
  label(ctx, 'LIVES', W - 18, 17, 15, COLORS.dim, 'right');
  const lives = Math.max(0, g.player.lives);
  for (let i = 0; i < lives; i++) miniShip(ctx, W - 40 - i * 30, 40, COLORS.player);
  for (let i = 0; i < g.player.shield; i++) {
    ctx.beginPath();
    ctx.arc(W - 40 - lives * 30 - i * 18 - 6, 40, 7, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4db8ff';
    ctx.stroke();
  }
}

function drawBossBar(ctx, g) {
  const boss = g.enemies.find((e) => e.type === 'warden');
  if (!boss) return;
  label(ctx, ENEMY_SPECS.warden.label, W / 2, ARENA.y + 22, 16, ENEMY_SPECS.warden.color, 'center');
  bar(ctx, W / 2 - 200, ARENA.y + 28, 400, 12, boss.hp / boss.maxHp, ENEMY_SPECS.warden.color);
}

function drawMeters(ctx, g) {
  const y = ARENA.y + ARENA.h + 6;
  ctx.fillStyle = '#070817';
  ctx.fillRect(0, y - 2, W, H - y + 2);
  const mult = multiplier(g.stats);
  label(ctx, `x${mult}`, 18, y + 31, 34, mult >= 5 ? COLORS.gold : COLORS.text);
  const frac = (g.stats.heat - Math.floor(g.stats.heat)) || (mult >= HEAT.maxMultiplier ? 1 : 0);
  bar(ctx, 84, y + 8, 150, 12, frac, COLORS.gold);
  label(ctx, 'MULTIPLIER', 84, y + 36, 13, COLORS.dim);

  const p = g.player;
  const ready = p.pulseCharge >= PLAYER.pulseMax;
  bar(ctx, 270, y + 8, 170, 12, p.pulseCharge / PLAYER.pulseMax, COLORS.pulse);
  label(ctx, ready ? 'PULSE READY [E]' : 'PULSE: graze, close kills', 270, y + 36, 13, ready ? COLORS.pulse : COLORS.dim);

  bar(ctx, 480, y + 8, 110, 12, 1 - p.dashCooldown / PLAYER.dashCooldown, COLORS.player);
  label(ctx, p.dashCooldown === 0 ? 'DASH READY [SHIFT]' : 'DASH', 480, y + 36, 13, p.dashCooldown === 0 ? COLORS.player : COLORS.dim);

  if (p.overdrive > 0) {
    bar(ctx, 630, y + 8, 90, 12, p.overdrive / PLAYER.overdriveTime, COLORS.gold);
    label(ctx, 'TRIPLE SHOT', 630, y + 36, 13, COLORS.gold);
  }
  label(ctx, `KILLS ${g.stats.kills}`, W - 18, y + 20, 15, COLORS.text, 'right');
  label(ctx, `GRAZES ${g.stats.grazes}`, W - 18, y + 38, 13, COLORS.pulse, 'right');
}

export function drawHud(ctx, g) {
  drawTopBar(ctx, g);
  drawMeters(ctx, g);
  if (g.mode === 'play') drawBossBar(ctx, g);
}
