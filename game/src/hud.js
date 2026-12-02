// The heads-up display: score on top, lives in the corner, wave number, and the meter strip below the arena
// with the multiplier, the spectrum burst, the dash and the prism chain.

import { ARENA, COLORS, H, HEAT, PLAYER, W } from './config.js';
import { multiplier } from './scoring.js';
import { HUE, HUES, eclipseHue } from './spectrum.js';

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

function miniPrism(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y - 11);
  ctx.lineTo(x + 11, y + 9);
  ctx.lineTo(x - 11, y + 9);
  ctx.closePath();
  ctx.fillStyle = '#cfeaff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  HUES.forEach((hue, i) => {
    ctx.fillStyle = HUE[hue].color;
    ctx.fillRect(x - 6 + i * 4, y + 2, 3, 6);
  });
}

function drawTopBar(ctx, g) {
  ctx.fillStyle = '#08061a';
  ctx.fillRect(0, 0, W, ARENA.y - 4);
  label(ctx, `WAVE ${Math.max(1, g.wave)}`, 18, 34, 30, COLORS.gold);
  // The best on record is never below the run in progress: once you pass it, the run is the best.
  const score = Math.floor(g.stats.score);
  if (g.best > 0 && score > g.best) label(ctx, `NEW BEST ${formatScore(score)}`, 18, 55, 15, COLORS.gold);
  else label(ctx, `BEST ${formatScore(Math.max(g.best, score))}`, 18, 55, 15, COLORS.dim);
  label(ctx, 'SCORE', W / 2, 17, 15, COLORS.dim, 'center');
  label(ctx, formatScore(score), W / 2, 53, 40, COLORS.text, 'center');
  label(ctx, 'LIVES', W - 18, 17, 15, COLORS.dim, 'right');
  const lives = Math.max(0, g.player.lives);
  for (let i = 0; i < lives; i++) miniPrism(ctx, W - 32 - i * 30, 38);
  for (let i = 0; i < g.player.shield; i++) {
    ctx.beginPath();
    ctx.arc(W - 32 - lives * 30 - i * 18 - 2, 40, 7, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#9fe7ff';
    ctx.stroke();
  }
  // The one rule, always on screen.
  label(ctx, 'WHITE SPLITS ON EVERY HIT', 588, 26, 12, COLORS.text);
  label(ctx, 'RAYS BREAK THEIR OWN HUE', 588, 44, 12, COLORS.dim);
  HUES.forEach((hue, i) => {
    ctx.fillStyle = HUE[hue].color;
    ctx.fillRect(588 + i * 18, 51, 14, 4);
  });
}

function drawBossBar(ctx, g) {
  const boss = g.enemies.find((e) => e.type === 'eclipse');
  if (!boss) return;
  const weak = HUE[eclipseHue(boss)];
  label(ctx, `ECLIPSE  WEAK TO ${weak.name}`, W / 2, ARENA.y + 24, 16, weak.color, 'center');
  bar(ctx, W / 2 - 200, ARENA.y + 30, 400, 12, boss.hp / boss.maxHp, weak.color);
}

function drawMeters(ctx, g) {
  const y = ARENA.y + ARENA.h + 6;
  ctx.fillStyle = '#08061a';
  ctx.fillRect(0, y - 2, W, H - y + 2);
  const mult = multiplier(g.stats);
  label(ctx, `x${mult}`, 18, y + 31, 34, mult >= 5 ? COLORS.gold : COLORS.text);
  const frac = (g.stats.heat - Math.floor(g.stats.heat)) || (mult >= HEAT.maxMultiplier ? 1 : 0);
  bar(ctx, 84, y + 8, 140, 12, frac, COLORS.gold);
  label(ctx, 'MULTIPLIER', 84, y + 36, 13, COLORS.dim);

  const p = g.player;
  const ready = p.pulseCharge >= PLAYER.pulseMax;
  bar(ctx, 246, y + 8, 160, 12, p.pulseCharge / PLAYER.pulseMax, COLORS.pulse);
  label(ctx, ready ? 'BURST READY [E]' : 'BURST: grazes, chains', 246, y + 36, 13, ready ? COLORS.pulse : COLORS.dim);

  bar(ctx, 428, y + 8, 96, 12, 1 - p.dashCooldown / PLAYER.dashCooldown, COLORS.glass);
  label(ctx, p.dashCooldown === 0 ? 'DASH [SHIFT]' : 'DASH', 428, y + 36, 13, p.dashCooldown === 0 ? COLORS.glass : COLORS.dim);

  // The prism chain: the longest run of ray kills from one white shot.
  const chain = liveChain(g);
  label(ctx, 'PRISM', 548, y + 18, 15, COLORS.text);
  HUES.forEach((hue, i) => {
    ctx.fillStyle = HUE[hue].color;
    ctx.fillRect(606 + i * 16, y + 7, 12, 12);
  });
  label(ctx, chain > 1 ? `CHAIN x${chain}` : `BEST CHAIN x${g.stats.bestChain}`, 548, y + 36, 13, chain > 1 ? COLORS.gold : COLORS.dim);

  if (p.overdrive > 0) {
    bar(ctx, 676, y + 8, 70, 12, p.overdrive / PLAYER.overdriveTime, '#ffffff');
    label(ctx, 'WIDE BEAM', 676, y + 36, 13, '#ffffff');
  }
  label(ctx, `KILLS ${g.stats.kills}`, W - 18, y + 13, 13, COLORS.text, 'right');
  label(ctx, `PRISM KILLS ${g.stats.prismKills}`, W - 18, y + 26, 12, HUE.green.soft, 'right');
  label(ctx, `GRAZES ${g.stats.grazes}`, W - 18, y + 39, 12, COLORS.pulse, 'right');
}

// The highest chain among beams still in flight, so the strip lights up while a chain is running.
function liveChain(g) {
  let best = 0;
  for (const r of g.rays) best = Math.max(best, r.beam.chain + 1);
  return best;
}

export function drawHud(ctx, g) {
  drawTopBar(ctx, g);
  drawMeters(ctx, g);
  if (g.mode === 'play') drawBossBar(ctx, g);
}
