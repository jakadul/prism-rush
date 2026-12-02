// The arena itself: a dark cut-crystal floor, a faint band of spectrum across it and a glass frame.
// Drawn once into an offscreen canvas, then copied each frame.

import { ARENA, COLORS, H, W } from './config.js';

const SPECTRUM = ['#ff3b4e', '#ffb13b', '#f4ff3b', '#38ff7a', '#3bd8ff', '#3b8cff', '#9b5bff'];
let cache = null;

function hash(i, j) {
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function facets(ctx) {
  const size = 72;
  const h = size * Math.sqrt(3) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.clip();
  for (let row = -1; row * h < ARENA.h + h; row++) {
    for (let col = -1; col * size < ARENA.w + size * 2; col++) {
      const x0 = ARENA.x + col * size + (row % 2 ? size / 2 : 0);
      const y0 = ARENA.y + row * h;
      for (const up of [0, 1]) {
        ctx.beginPath();
        if (up) { ctx.moveTo(x0, y0 + h); ctx.lineTo(x0 + size / 2, y0); ctx.lineTo(x0 + size, y0 + h); }
        else { ctx.moveTo(x0 + size / 2, y0); ctx.lineTo(x0 + size * 1.5, y0); ctx.lineTo(x0 + size, y0 + h); }
        ctx.closePath();
        const v = hash(row * 2 + up, col);
        ctx.fillStyle = `rgba(120,105,220,${0.03 + v * 0.07})`;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(190,180,255,0.07)';
        ctx.stroke();
      }
    }
  }
  // A wide band of spectrum crossing the floor, as if a prism hung above the arena.
  const band = ctx.createLinearGradient(ARENA.x + 220, ARENA.y + ARENA.h, ARENA.x + 560, ARENA.y);
  SPECTRUM.forEach((c, i) => band.addColorStop(i / (SPECTRUM.length - 1), c));
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.moveTo(ARENA.x + 120, ARENA.y + ARENA.h);
  ctx.lineTo(ARENA.x + 520, ARENA.y);
  ctx.lineTo(ARENA.x + 900, ARENA.y);
  ctx.lineTo(ARENA.x + 420, ARENA.y + ARENA.h);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function build() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const glow = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * 0.62);
  glow.addColorStop(0, COLORS.bg);
  glow.addColorStop(1, COLORS.bgEdge);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  facets(ctx);
  return c;
}

export function drawBackdrop(ctx, time) {
  if (!cache) cache = build();
  ctx.drawImage(cache, 0, 0);
  // The frame is a strip of glass that runs through the whole spectrum.
  const edge = ctx.createLinearGradient(ARENA.x, 0, ARENA.x + ARENA.w, 0);
  SPECTRUM.forEach((c, i) => edge.addColorStop(i / (SPECTRUM.length - 1), c));
  ctx.save();
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 8 + Math.sin(time * 3) * 3;
  ctx.lineWidth = 4;
  ctx.strokeStyle = edge;
  ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.strokeRect(ARENA.x + 5, ARENA.y + 5, ARENA.w - 10, ARENA.h - 10);
  ctx.restore();
}
