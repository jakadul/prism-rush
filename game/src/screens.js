// Full-screen panels: the title card, the game-over summary, the wave banner and the pause notice.

import { ARENA, COLORS, ENEMY_SPECS, H, W } from './config.js';
import { drawEnemy } from './sprites.js';
import { makeEnemy } from './enemies.js';
import { formatScore } from './hud.js';

function text(ctx, str, x, y, size, color, align = 'center', glow = null) {
  ctx.save();
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = align;
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 22; }
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#050510';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(5,5,16,${alpha})`;
  ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
}

function panel(ctx, x, y, w, h, border) {
  ctx.fillStyle = 'rgba(8,9,30,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.strokeRect(x, y, w, h);
}

export function drawBanner(ctx, g) {
  if (!g.banner || g.mode !== 'play') return;
  const t = g.banner.life / g.banner.max;
  ctx.globalAlpha = Math.min(1, t * 3);
  text(ctx, g.banner.text, W / 2, ARENA.y + ARENA.h / 2 - 90, 44, COLORS.gold, 'center', COLORS.gold);
  ctx.globalAlpha = 1;
}

const LEGEND = ['drifter', 'darter', 'splitter', 'gunner', 'warden'];

export function drawTitle(ctx, g) {
  dim(ctx, 0.78);
  text(ctx, 'PRISM RUSH', W / 2, 150, 84, COLORS.player, 'center', COLORS.player);
  text(ctx, 'SHOOT CLOSE. GRAZE BOLTS. KEEP THE MULTIPLIER ALIVE.', W / 2, 190, 21, COLORS.text);

  const colWidth = 170;
  LEGEND.forEach((type, i) => {
    const x = W / 2 + (i - 2) * colWidth;
    const e = makeEnemy(type, x, 262, 1);
    e.r = Math.min(e.r, 26);
    if (type === 'warden') e.r = 26;
    drawEnemy(ctx, e, g);
    text(ctx, ENEMY_SPECS[type].label, x, 318, 16, ENEMY_SPECS[type].color);
    text(ctx, `${ENEMY_SPECS[type].points} PTS`, x, 338, 15, COLORS.text);
    text(ctx, ENEMY_SPECS[type].note, x, 357, 12, COLORS.dim);
  });

  text(ctx, 'CLOSE KILL = DOUBLE POINTS      GRAZE A BOLT = +20 x MULT AND PULSE CHARGE', W / 2, 400, 16, COLORS.gold);
  text(ctx, 'WAVE WITHOUT A HIT = +1000 x WAVE      A BOSS COMES EVERY 5TH WAVE', W / 2, 424, 16, COLORS.good);
  text(ctx, 'WASD MOVE   MOUSE AIM + HOLD CLICK FIRE   SHIFT DASH   E PULSE   P PAUSE   M MUTE', W / 2, 456, 15, COLORS.dim);
  const blink = Math.floor(g.time * 2.4) % 2 === 0;
  if (blink) text(ctx, 'CLICK OR PRESS ENTER TO START', W / 2, 510, 30, '#ffffff', 'center', COLORS.player);
}

export function drawGameOver(ctx, g) {
  dim(ctx, 0.7);
  const x = W / 2 - 300;
  const y = ARENA.y + 28;
  panel(ctx, x, y, 600, 420, COLORS.bolt);
  text(ctx, 'GAME OVER', W / 2, y + 72, 62, COLORS.bolt, 'center', COLORS.bolt);
  text(ctx, 'FINAL SCORE', W / 2, y + 112, 20, COLORS.dim);
  text(ctx, formatScore(g.stats.score), W / 2, y + 172, 70, COLORS.text);
  if (g.newBest) text(ctx, 'NEW BEST!', W / 2, y + 204, 24, COLORS.gold, 'center', COLORS.gold);
  else text(ctx, `BEST ${formatScore(g.best)}`, W / 2, y + 204, 20, COLORS.dim);

  const cells = [
    ['WAVE', String(g.wave)], ['KILLS', String(g.stats.kills)],
    ['BEST MULT', `x${g.stats.bestMult}`], ['GRAZES', String(g.stats.grazes)],
  ];
  cells.forEach(([name, value], i) => {
    const cx = x + 75 + i * 150;
    text(ctx, value, cx, y + 262, 34, COLORS.gold);
    text(ctx, name, cx, y + 286, 15, COLORS.dim);
  });
  if (g.cause) text(ctx, `DESTROYED BY ${g.cause.text.toUpperCase()} ON WAVE ${g.cause.wave}`, W / 2, y + 332, 17, COLORS.bolt);
  text(ctx, `${g.stats.closeKills} CLOSE KILLS PAID DOUBLE`, W / 2, y + 358, 15, COLORS.dim);
  if (g.time - g.overAt > 0.5) text(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', W / 2, y + 400, 24, '#ffffff', 'center', COLORS.player);
}

export function drawPaused(ctx) {
  dim(ctx, 0.6);
  text(ctx, 'PAUSED', W / 2, H / 2, 64, COLORS.text, 'center', COLORS.player);
  text(ctx, 'PRESS P TO RESUME', W / 2, H / 2 + 44, 22, COLORS.dim);
}
