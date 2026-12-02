// Full-screen panels: the title card, the game-over summary, the wave banner and the pause notice.

import { ARENA, COLORS, ENEMY_SPECS, H, W } from './config.js';
import { drawEnemy, drawRay, drawShot } from './sprites.js';
import { HUE } from './spectrum.js';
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

const LEGEND = [['blot', 'red'], ['streak', 'green'], ['umbra', 'blue'], ['gloom', 'red'], ['veil', 'green'], ['eclipse', null]];
const SPECTRUM = ['#ff3b4e', '#ffb13b', '#f4ff3b', '#38ff7a', '#3bd8ff', '#3b8cff', '#9b5bff'];

function spectrumTitle(ctx, str, x, y, size) {
  ctx.save();
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = 'center';
  const half = ctx.measureText(str).width / 2;
  const grad = ctx.createLinearGradient(x - half, 0, x + half, 0);
  SPECTRUM.forEach((c, i) => grad.addColorStop(i / (SPECTRUM.length - 1), c));
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 24;
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#050510';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = grad;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// The rule as a picture: a white shot hits a red shade, splits, and its red ray breaks the next red shade.
function drawRuleDiagram(ctx, g, y) {
  const lens = makeEnemy('blot', W / 2 - 120, y, 1, 'red');
  drawShot(ctx, { x: lens.x - 18, y, vx: 900, vy: 0 });
  drawShot(ctx, { x: lens.x - 70, y, vx: 900, vy: 0 });
  drawEnemy(ctx, lens, g);
  const targets = [['red', -0.42, 'blot', 'BREAKS'], ['green', 0, 'mote', 'BREAKS'], ['blue', 0.42, 'blot', 'SOAKED UP']];
  targets.forEach(([hue, bend, type, verdict], i) => {
    const len = 190;
    const tx = lens.x + Math.cos(bend) * len;
    const ty = y + Math.sin(bend) * len * 0.5;
    drawRay(ctx, { x: tx - 18, y: ty, ox: lens.x + 10, oy: y, hue, life: 1, max: 1 });
    const shade = makeEnemy(type, tx + 6, ty, 1, i === 2 ? 'red' : hue);
    drawEnemy(ctx, shade, g);
    text(ctx, i === 2 ? 'BLUE RAY, RED SHADE: ' + verdict : `${HUE[hue].name} RAY, ${HUE[hue].name} SHADE: ${verdict}`, tx + 30, ty + 5, 13, i === 2 ? COLORS.dim : HUE[hue].color, 'left');
  });
  text(ctx, 'WHITE SHOT', lens.x - 60, y - 16, 12, COLORS.text);
}

export function drawTitle(ctx, g) {
  dim(ctx, 0.8);
  spectrumTitle(ctx, 'PRISM RUSH', W / 2, 140, 80);
  text(ctx, 'LIGHT AGAINST INK: SHADES OF COLOURED GLASS THAT DRINK LIGHT', W / 2, 172, 15, COLORS.dim);
  text(ctx, 'YOU ARE A PRISM. EVERY HIT SPLITS YOUR LIGHT INTO RED, GREEN AND BLUE.', W / 2, 194, 17, COLORS.text);
  drawRuleDiagram(ctx, g, 252);

  const colWidth = 148;
  LEGEND.forEach(([type, hue], i) => {
    const x = W / 2 + (i - 2.5) * colWidth;
    const e = makeEnemy(type, x, 350, 1, hue);
    if (type === 'eclipse') { e.r = 24; e.phase = 0.3; }
    else if (type === 'streak') e.state = 'rest';
    else if (type === 'umbra') e.r = 18;
    drawEnemy(ctx, e, g);
    const color = hue ? HUE[hue].color : '#ffffff';
    text(ctx, ENEMY_SPECS[type].label, x, 398, 16, color);
    text(ctx, `${ENEMY_SPECS[type].points} PTS`, x, 416, 14, COLORS.text);
    text(ctx, ENEMY_SPECS[type].note, x, 432, 12, COLORS.dim);
  });

  text(ctx, 'RAY KILLS CHAIN: x2, x3 ... PER SHOT   CLOSE KILL = DOUBLE   GRAZE INK = +20 x MULT', W / 2, 462, 15, COLORS.gold);
  text(ctx, 'WAVE WITHOUT A HIT = +1000 x WAVE      THE ECLIPSE RISES EVERY 5TH WAVE', W / 2, 482, 15, COLORS.good);
  text(ctx, 'WASD MOVE   MOUSE AIM + HOLD CLICK FIRE   SHIFT DASH   E BURST   P PAUSE   M MUTE', W / 2, 504, 14, COLORS.dim);
  const blink = Math.floor(g.time * 2.4) % 2 === 0;
  if (blink) text(ctx, 'CLICK OR PRESS ENTER TO START', W / 2, 538, 26, '#ffffff', 'center', '#ffffff');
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
    ['WAVE', String(g.wave)], ['KILLS', String(g.stats.kills)], ['PRISM KILLS', String(g.stats.prismKills)],
    ['BEST CHAIN', `x${g.stats.bestChain}`], ['BEST MULT', `x${g.stats.bestMult}`],
  ];
  cells.forEach(([name, value], i) => {
    const cx = x + 60 + i * 120;
    text(ctx, value, cx, y + 262, 34, COLORS.gold);
    text(ctx, name, cx, y + 286, 15, COLORS.dim);
  });
  if (g.cause) text(ctx, `DESTROYED BY ${g.cause.text.toUpperCase()} ON WAVE ${g.cause.wave}`, W / 2, y + 332, 17, COLORS.bolt);
  text(ctx, `${g.stats.closeKills} CLOSE KILLS PAID DOUBLE   ${g.stats.grazes} INK DROPS GRAZED`, W / 2, y + 358, 15, COLORS.dim);
  if (g.time - g.overAt > 0.5) text(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', W / 2, y + 400, 24, '#ffffff', 'center', '#ffffff');
}

export function drawPaused(ctx) {
  dim(ctx, 0.6);
  text(ctx, 'PAUSED', W / 2, H / 2, 64, COLORS.text, 'center', '#ffffff');
  text(ctx, 'PRESS P TO RESUME', W / 2, H / 2 + 44, 22, COLORS.dim);
}
