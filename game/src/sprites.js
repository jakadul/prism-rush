// Shape drawing for every actor, in the style of stained glass: solid colour held in thick dark leading.
// Only light glows (the prism, white shots, rays); shades and ink are flat colour with a lead outline.

import { COLORS, ENEMY_SPECS, PLAYER } from './config.js';
import { HUE, hueColor, hueDeep, eclipseHue } from './spectrum.js';
import { pickupLook } from './pickups.js';
import { veilIsSolid } from './refraction.js';

const LEAD = '#0b0714';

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

// A soft outline: a circle whose edge ripples, so shades look like living drops of colour.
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

function leaded(ctx, fill, width = 3.5) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = LEAD;
  ctx.stroke();
}

// The glint on a pane of coloured glass.
function glint(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.18, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
}

// Two eyes that follow the player: every shade is watching you.
function eyes(ctx, e, target, size, pupil = LEAD) {
  const a = Math.atan2(target.y - e.y, target.x - e.x);
  const lx = Math.cos(a) * size * 0.45;
  const ly = Math.sin(a) * size * 0.45;
  for (const side of [-1, 1]) {
    const ex = e.x + lx + Math.cos(a + Math.PI / 2) * side * size * 0.85;
    const ey = e.y + ly + Math.sin(a + Math.PI / 2) * side * size * 0.85;
    ctx.beginPath();
    ctx.arc(ex, ey, size * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = LEAD;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex + Math.cos(a) * size * 0.22, ey + Math.sin(a) * size * 0.22, size * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = pupil;
    ctx.fill();
  }
}

export function drawPlayer(ctx, p, time) {
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.aim);
  // The prism is the one light source: a glass triangle with the spectrum fanning out of its back face.
  ['red', 'green', 'blue'].forEach((hue, i) => {
    ctx.beginPath();
    ctx.moveTo(-7, (i - 1) * 3);
    ctx.lineTo(-24, (i - 1) * 10);
    ctx.lineWidth = 3;
    ctx.strokeStyle = HUE[hue].color;
    ctx.stroke();
  });
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 22;
  polygon(ctx, 0, 0, 18, 3, 0);
  const glass = ctx.createLinearGradient(-12, -14, 12, 14);
  glass.addColorStop(0, '#ffffff');
  glass.addColorStop(0.55, p.overdrive > 0 ? '#fff6c4' : '#d9f1ff');
  glass.addColorStop(1, '#9fb4ff');
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = LEAD;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-6, -7);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
  for (let i = 0; i < p.shield; i++) {
    polygon(ctx, p.x, p.y, 25 + i * 6, 6, time);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#9fe7ff';
    ctx.stroke();
  }
  // The thin ring marks the graze zone: ink drops passing through it pay out.
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER.grazeRadius, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.stroke();
}

export function drawEnemy(ctx, e, g) {
  const t = g.time + e.x * 0.01;
  const hue = e.type === 'eclipse' ? eclipseHue(e) : e.hue;
  // A hit flashes the glass white; the boss keeps its colour so its weak hue is always readable.
  const fill = e.hurt > 0 && e.type !== 'eclipse' ? '#ffffff' : hueDeep(hue);
  const look = g.player;
  ctx.save();
  if (e.type === 'blot') {
    blob(ctx, e.x, e.y, e.r, t);
    leaded(ctx, fill);
    glint(ctx, e.x, e.y, e.r);
    eyes(ctx, e, look, 4.2);
  } else if (e.type === 'streak') {
    if (e.state === 'aim') drawAimLine(ctx, e, hueColor(hue));
    const a = e.state === 'aim' || e.state === 'charge' ? e.aimAngle : 0;
    const at = (ang, d) => [e.x + Math.cos(a + ang) * d, e.y + Math.sin(a + ang) * d];
    ctx.beginPath();
    ctx.moveTo(...at(0, 19));
    ctx.lineTo(...at(2.5, 15));
    ctx.lineTo(...at(Math.PI, 5));
    ctx.lineTo(...at(-2.5, 15));
    ctx.closePath();
    leaded(ctx, fill);
    ctx.beginPath();
    ctx.arc(...at(0, 6), 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else if (e.type === 'umbra') {
    blob(ctx, e.x, e.y, e.r, t, 5, 0.16);
    leaded(ctx, fill, 4);
    blob(ctx, e.x, e.y + 2, e.r * 0.55, -t, 4, 0.2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(11,7,20,0.45)';
    ctx.stroke();
    glint(ctx, e.x, e.y, e.r);
    eyes(ctx, e, look, 6);
    drawPips(ctx, e);
  } else if (e.type === 'mote') {
    polygon(ctx, e.x, e.y, e.r + 1, 4, e.spin * 3);
    leaded(ctx, fill, 3);
  } else if (e.type === 'gloom') {
    const a = Math.atan2(look.y - e.y, look.x - e.x);
    blob(ctx, e.x, e.y, e.r, t, 9, 0.1);
    leaded(ctx, fill, 3.5);
    glint(ctx, e.x, e.y, e.r);
    // Its mouth, full of ink, always facing you.
    ctx.beginPath();
    ctx.ellipse(e.x + Math.cos(a) * e.r * 0.5, e.y + Math.sin(a) * e.r * 0.5, e.r * 0.36, e.r * 0.26, a + Math.PI / 2, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.bolt;
    ctx.stroke();
    eyes(ctx, { x: e.x - Math.cos(a) * 5, y: e.y - Math.sin(a) * 5 }, look, 3.6);
    drawPips(ctx, e);
  } else if (e.type === 'veil') {
    drawVeil(ctx, e, t, fill, veilIsSolid(g));
  } else if (e.type === 'eclipse') {
    drawEclipse(ctx, e, look, hue);
  }
  ctx.restore();
}

// A veil is a hanging sheet of thin glass: see-through, so white light passes it by.
function drawVeil(ctx, e, t, fill, solid) {
  ctx.beginPath();
  ctx.moveTo(e.x - e.r, e.y + e.r);
  ctx.quadraticCurveTo(e.x - e.r * 1.1, e.y - e.r * 1.3, e.x, e.y - e.r * 1.2);
  ctx.quadraticCurveTo(e.x + e.r * 1.1, e.y - e.r * 1.3, e.x + e.r, e.y + e.r);
  for (let i = 4; i >= 0; i--) {
    const x = e.x - e.r + (i / 4) * e.r * 2;
    ctx.lineTo(x, e.y + e.r + Math.sin(t * 6 + i * 1.7) * 5 - (i % 2) * 6);
  }
  ctx.closePath();
  ctx.globalAlpha = solid ? 1 : 0.5;
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.globalAlpha = 1;
  if (!solid) ctx.setLineDash([7, 4]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = solid ? LEAD : fill;
  ctx.stroke();
  ctx.setLineDash([]);
  eyes(ctx, { x: e.x, y: e.y - 4 }, { x: e.x, y: e.y + 40 }, 3.8);
  drawPips(ctx, e);
}

function drawEclipse(ctx, e, look, hue) {
  // A dark sun whose corona burns in the hue it is weak to right now.
  const flame = hueColor(hue);
  for (let i = 0; i < 14; i++) {
    const a = e.phase * 0.6 + (i / 14) * Math.PI * 2;
    const len = e.r * (1.45 + 0.2 * Math.sin(e.phase * 5 + i * 1.3));
    ctx.beginPath();
    ctx.moveTo(e.x + Math.cos(a - 0.2) * e.r * 0.92, e.y + Math.sin(a - 0.2) * e.r * 0.92);
    ctx.lineTo(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len);
    ctx.lineTo(e.x + Math.cos(a + 0.2) * e.r * 0.92, e.y + Math.sin(a + 0.2) * e.r * 0.92);
    ctx.closePath();
    leaded(ctx, flame, 2.5);
  }
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  leaded(ctx, '#1a1226', 5);
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = hueDeep(hue);
  ctx.stroke();
  eyes(ctx, e, look, 11, e.hp < e.maxHp * 0.5 ? COLORS.bolt : hueDeep(hue));
}

function drawAimLine(ctx, e, color) {
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(e.x, e.y);
  ctx.lineTo(e.x + Math.cos(e.aimAngle) * 520, e.y + Math.sin(e.aimAngle) * 520);
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

function drawPips(ctx, e) {
  for (let i = 0; i < e.hp; i++) {
    ctx.beginPath();
    ctx.arc(e.x - (e.hp - 1) * 5 + i * 10, e.y - e.r - 11, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = LEAD;
    ctx.stroke();
  }
}

export function drawWarning(ctx, w, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 24);
  const color = w.type === 'eclipse' ? '#ffffff' : hueColor(w.hue);
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(w.x, w.y, ENEMY_SPECS[w.type].radius + 8 + pulse * 6, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.5 + pulse * 0.5;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = color;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('!', w.x, w.y + 6);
}

// Ink drops: a hot magenta teardrop with a dark heart, pointing the way it falls.
export function drawBolt(ctx, b) {
  const a = Math.atan2(b.vy, b.vx);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(a);
  ctx.scale(1.25, 1.25);
  ctx.beginPath();
  ctx.moveTo(b.r * 2.1, 0);
  ctx.quadraticCurveTo(b.r * 0.6, -b.r * 1.15, -b.r, -b.r * 0.6);
  ctx.arc(-b.r * 0.2, 0, b.r * 1.05, -Math.PI * 0.75, Math.PI * 0.75, true);
  ctx.quadraticCurveTo(b.r * 0.6, b.r * 1.15, b.r * 2.1, 0);
  ctx.closePath();
  ctx.fillStyle = COLORS.bolt;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = LEAD;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-b.r * 0.15, 0, b.r * 0.5, 0, Math.PI * 2);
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
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = grad;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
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
  polygon(ctx, k.x, k.y, k.r + 3 + Math.sin(time * 6) * 1.5, 6, time);
  ctx.fillStyle = look.color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = LEAD;
  ctx.stroke();
  ctx.fillStyle = LEAD;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(look.letter, k.x, k.y + 6);
}
