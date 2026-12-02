// Shape drawing for every actor. Shades are ink with a bright rim in their hue; light is white until it splits.

import { COLORS, ENEMY_SPECS, PLAYER } from './config.js';
import { HUE, hueColor, eclipseHue } from './spectrum.js';
import { pickupLook } from './pickups.js';
import { veilIsSolid } from './refraction.js';

function polygon(ctx, x, y, radius, sides, rotation) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i / sides) * Math.PI * 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// A soft ink outline: a circle whose edge ripples, so shades look liquid rather than machined.
function blob(ctx, x, y, radius, time, lumps = 7, depth = 0.12) {
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r = radius * (1 + depth * Math.sin(a * lumps + time * 3) * 0.6 + depth * 0.4 * Math.sin(a * 3 - time * 2));
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function inked(ctx, rim, width = 3.5, fill = COLORS.ink) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = rim;
  ctx.stroke();
}

// Two glowing eyes that follow the player: every shade is watching you.
function eyes(ctx, e, target, size, color) {
  const a = Math.atan2(target.y - e.y, target.x - e.x);
  const lx = Math.cos(a) * size * 0.5;
  const ly = Math.sin(a) * size * 0.5;
  for (const side of [-1, 1]) {
    const ex = e.x + lx + Math.cos(a + Math.PI / 2) * side * size * 0.75;
    const ey = e.y + ly + Math.sin(a + Math.PI / 2) * side * size * 0.75;
    ctx.beginPath();
    ctx.arc(ex, ey, size * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export function drawPlayer(ctx, p, time) {
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.aim);
  // The prism: a glass triangle with the spectrum showing through it.
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 20;
  polygon(ctx, 0, 0, 17, 3, 0);
  const glass = ctx.createLinearGradient(-12, -14, 12, 14);
  glass.addColorStop(0, '#ffffff');
  glass.addColorStop(0.5, p.overdrive > 0 ? '#fff6c4' : '#cfeaff');
  glass.addColorStop(1, '#7c8cff');
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ['red', 'green', 'blue'].forEach((hue, i) => {
    ctx.beginPath();
    ctx.moveTo(-6, (i - 1) * 3);
    ctx.lineTo(-15, (i - 1) * 7);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = HUE[hue].color;
    ctx.stroke();
  });
  ctx.restore();
  ctx.globalAlpha = 1;
  for (let i = 0; i < p.shield; i++) {
    polygon(ctx, p.x, p.y, 24 + i * 6, 6, time);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#9fe7ff';
    ctx.stroke();
  }
  // The thin ring marks the graze zone: ink drops passing through it pay out.
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER.grazeRadius, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.stroke();
}

export function drawEnemy(ctx, e, g) {
  const t = g.time + e.x * 0.01;
  // A hit flashes the rim white; the boss keeps its colour so its weak hue is always readable.
  const rim = e.type === 'eclipse' ? hueColor(eclipseHue(e)) : e.hurt > 0 ? '#ffffff' : hueColor(e.hue);
  const look = g.player;
  ctx.save();
  ctx.shadowColor = rim;
  ctx.shadowBlur = 16;
  if (e.type === 'blot') {
    blob(ctx, e.x, e.y, e.r, t);
    inked(ctx, rim);
    ctx.shadowBlur = 0;
    eyes(ctx, e, look, 4, rim);
  } else if (e.type === 'streak') {
    if (e.state === 'aim') drawAimLine(ctx, e, rim);
    const a = e.state === 'aim' || e.state === 'charge' ? e.aimAngle : 0;
    const at = (ang, d) => [e.x + Math.cos(a + ang) * d, e.y + Math.sin(a + ang) * d];
    ctx.beginPath();
    ctx.moveTo(...at(0, 18));
    ctx.lineTo(...at(2.5, 14));
    ctx.lineTo(...at(Math.PI, 5));
    ctx.lineTo(...at(-2.5, 14));
    ctx.closePath();
    inked(ctx, rim);
  } else if (e.type === 'umbra') {
    blob(ctx, e.x, e.y, e.r, t, 5, 0.16);
    inked(ctx, rim, 4);
    ctx.shadowBlur = 0;
    eyes(ctx, e, look, 5, rim);
    drawPips(ctx, e, rim);
  } else if (e.type === 'mote') {
    polygon(ctx, e.x, e.y, e.r, 4, e.spin * 3);
    inked(ctx, rim, 3);
  } else if (e.type === 'gloom') {
    const a = Math.atan2(look.y - e.y, look.x - e.x);
    blob(ctx, e.x, e.y, e.r, t, 9, 0.1);
    inked(ctx, rim, 3.5);
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(e.x + Math.cos(a) * e.r * 0.5, e.y + Math.sin(a) * e.r * 0.5, e.r * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.bolt;
    ctx.fill();
    eyes(ctx, { x: e.x - Math.cos(a) * 4, y: e.y - Math.sin(a) * 4 }, look, 3.5, rim);
    drawPips(ctx, e, rim);
  } else if (e.type === 'veil') {
    drawVeil(ctx, e, t, rim, veilIsSolid(g));
  } else if (e.type === 'eclipse') {
    drawEclipse(ctx, e, look, rim);
  }
  ctx.restore();
}

// A veil is a hanging sheet of thin ink: see-through, so white light passes it by.
function drawVeil(ctx, e, t, rim, solid) {
  ctx.beginPath();
  ctx.moveTo(e.x - e.r, e.y + e.r);
  ctx.quadraticCurveTo(e.x - e.r * 1.1, e.y - e.r * 1.3, e.x, e.y - e.r * 1.2);
  ctx.quadraticCurveTo(e.x + e.r * 1.1, e.y - e.r * 1.3, e.x + e.r, e.y + e.r);
  for (let i = 4; i >= 0; i--) {
    const x = e.x - e.r + (i / 4) * e.r * 2;
    ctx.lineTo(x, e.y + e.r + Math.sin(t * 6 + i * 1.7) * 5 - (i % 2) * 6);
  }
  ctx.closePath();
  ctx.fillStyle = solid ? COLORS.ink : 'rgba(7,4,14,0.5)';
  ctx.fill();
  if (!solid) ctx.setLineDash([6, 4]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = rim;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  eyes(ctx, { x: e.x, y: e.y - 3 }, { x: e.x, y: e.y + 40 }, 3.5, rim);
  drawPips(ctx, e, rim);
}

function drawEclipse(ctx, e, look, rim) {
  // The corona burns in the hue the boss is weak to right now.
  for (let i = 0; i < 16; i++) {
    const a = e.phase * 0.6 + (i / 16) * Math.PI * 2;
    const len = e.r * (1.35 + 0.18 * Math.sin(e.phase * 5 + i * 1.3));
    ctx.beginPath();
    ctx.moveTo(e.x + Math.cos(a) * e.r * 0.95, e.y + Math.sin(a) * e.r * 0.95);
    ctx.lineTo(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len);
    ctx.lineWidth = 5;
    ctx.strokeStyle = rim;
    ctx.stroke();
  }
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  inked(ctx, rim, 5);
  ctx.shadowBlur = 0;
  eyes(ctx, e, look, 9, e.hp < e.maxHp * 0.5 ? COLORS.bolt : rim);
}

function drawAimLine(ctx, e, color) {
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(e.x, e.y);
  ctx.lineTo(e.x + Math.cos(e.aimAngle) * 520, e.y + Math.sin(e.aimAngle) * 520);
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = color;
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.restore();
}

function drawPips(ctx, e, color) {
  ctx.shadowBlur = 0;
  for (let i = 0; i < e.hp; i++) {
    ctx.beginPath();
    ctx.arc(e.x - (e.hp - 1) * 4.5 + i * 9, e.y - e.r - 11, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

export function drawWarning(ctx, w, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 24);
  const color = w.type === 'eclipse' ? '#ffffff' : hueColor(w.hue);
  ctx.beginPath();
  ctx.arc(w.x, w.y, ENEMY_SPECS[w.type].radius + 8 + pulse * 6, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.5 + pulse * 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('!', w.x, w.y + 6);
}

// Ink drops: a dark core inside a hot magenta ring, unlike any light the player makes.
export function drawBolt(ctx, b) {
  ctx.save();
  ctx.shadowColor = COLORS.bolt;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r + 1, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.bolt;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.restore();
}

export function drawShot(ctx, s) {
  ctx.save();
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.shot;
  ctx.stroke();
  ctx.restore();
}

// A refracted ray is drawn as the whole beam from where it split, brightest at its head.
export function drawRay(ctx, r) {
  const color = hueColor(r.hue);
  const len = Math.hypot(r.x - r.ox, r.y - r.oy) || 1;
  const keep = Math.min(len, 240);
  const tx = r.x - ((r.x - r.ox) / len) * keep;
  const ty = r.y - ((r.y - r.oy) / len) * keep;
  const grad = ctx.createLinearGradient(tx, ty, r.x, r.y);
  grad.addColorStop(0, color + '00');
  grad.addColorStop(1, color);
  ctx.save();
  ctx.globalAlpha = Math.min(1, (r.life / r.max) * 2.5);
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(r.x, r.y);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = grad;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

// The white flash where a shot hits a shade and comes apart into colour.
export function drawFlash(ctx, f) {
  const k = f.life / f.max;
  ctx.save();
  ctx.globalAlpha = k;
  ctx.translate(f.x, f.y);
  ctx.rotate(f.a);
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 18;
  polygon(ctx, 0, 0, 9 + (1 - k) * 8, 3, Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

export function drawPickup(ctx, k, time) {
  const look = pickupLook(k.kind);
  const blink = k.life < 3 && Math.floor(time * 8) % 2 === 0;
  if (blink) return;
  polygon(ctx, k.x, k.y, k.r + 2 + Math.sin(time * 6) * 1.5, 6, time);
  ctx.fillStyle = '#16123a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = look.color;
  ctx.stroke();
  ctx.fillStyle = look.color;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(look.letter, k.x, k.y + 6);
}
