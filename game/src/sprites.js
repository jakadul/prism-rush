// Shape drawing for every actor. Bold outlines and one colour per kind so threats read at a glance.

import { COLORS, ENEMY_SPECS, PLAYER } from './config.js';
import { pickupLook } from './pickups.js';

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

function outlined(ctx, fill, stroke = '#ffffff', width = 2.5) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function drawPlayer(ctx, p, time) {
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.aim);
  ctx.shadowColor = COLORS.player;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(17, 0);
  ctx.lineTo(-11, 11);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-11, -11);
  ctx.closePath();
  outlined(ctx, p.overdrive > 0 ? COLORS.gold : COLORS.player, '#ffffff', 2.5);
  ctx.restore();
  ctx.globalAlpha = 1;
  for (let i = 0; i < p.shield; i++) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 20 + i * 5, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4db8ff';
    ctx.stroke();
  }
  // The thin ring marks the graze zone: bolts passing through it pay out.
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER.grazeRadius, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,123,242,0.35)';
  ctx.stroke();
}

export function drawEnemy(ctx, e, g) {
  const spec = ENEMY_SPECS[e.type];
  const fill = e.hurt > 0 ? '#ffffff' : spec.color;
  ctx.save();
  ctx.shadowColor = spec.color;
  ctx.shadowBlur = 14;
  if (e.type === 'drifter') {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    outlined(ctx, fill);
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#2a0b1c';
    ctx.fill();
  } else if (e.type === 'darter') {
    if (e.state === 'aim') drawAimLine(ctx, e);
    const a = e.state === 'aim' || e.state === 'charge' ? e.aimAngle : 0;
    ctx.beginPath();
    ctx.moveTo(e.x + Math.cos(a) * 15, e.y + Math.sin(a) * 15);
    ctx.lineTo(e.x + Math.cos(a + 2.5) * 12, e.y + Math.sin(a + 2.5) * 12);
    ctx.lineTo(e.x + Math.cos(a - 2.5) * 12, e.y + Math.sin(a - 2.5) * 12);
    ctx.closePath();
    outlined(ctx, fill);
  } else if (e.type === 'splitter') {
    polygon(ctx, e.x, e.y, e.r, 6, e.spin);
    outlined(ctx, fill);
    polygon(ctx, e.x, e.y, e.r * 0.5, 6, -e.spin);
    ctx.fillStyle = '#06323a';
    ctx.fill();
    drawPips(ctx, e);
  } else if (e.type === 'shard') {
    polygon(ctx, e.x, e.y, e.r, 4, e.spin * 3);
    outlined(ctx, fill, '#ffffff', 2);
  } else if (e.type === 'gunner') {
    const a = Math.atan2(g.player.y - e.y, g.player.x - e.x);
    polygon(ctx, e.x, e.y, e.r * 1.2, 4, Math.PI / 4);
    outlined(ctx, fill);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + Math.cos(a) * (e.r + 9), e.y + Math.sin(a) * (e.r + 9));
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2a1050';
    ctx.stroke();
    drawPips(ctx, e);
  } else if (e.type === 'warden') {
    polygon(ctx, e.x, e.y, e.r, 8, e.spin * 0.3);
    outlined(ctx, fill, '#ffffff', 4);
    polygon(ctx, e.x, e.y, e.r * 0.55, 8, -e.spin * 0.6);
    ctx.fillStyle = e.hp < e.maxHp * 0.5 ? '#ff4d6d' : '#223b0c';
    ctx.fill();
  }
  ctx.restore();
}

function drawAimLine(ctx, e) {
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(e.x, e.y);
  ctx.lineTo(e.x + Math.cos(e.aimAngle) * 520, e.y + Math.sin(e.aimAngle) * 520);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,176,32,0.8)';
  ctx.stroke();
  ctx.restore();
}

function drawPips(ctx, e) {
  for (let i = 0; i < e.hp; i++) {
    ctx.beginPath();
    ctx.arc(e.x - (e.hp - 1) * 4.5 + i * 9, e.y - e.r - 9, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

export function drawWarning(ctx, w, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 24);
  const spec = ENEMY_SPECS[w.type];
  ctx.beginPath();
  ctx.arc(w.x, w.y, spec.radius + 8 + pulse * 6, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = spec.color;
  ctx.globalAlpha = 0.5 + pulse * 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = spec.color;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('!', w.x, w.y + 6);
}

export function drawBolt(ctx, b) {
  ctx.save();
  ctx.shadowColor = COLORS.bolt;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.bolt;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

export function drawShot(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.shot;
  ctx.stroke();
}

export function drawPickup(ctx, k, time) {
  const look = pickupLook(k.kind);
  const blink = k.life < 3 && Math.floor(time * 8) % 2 === 0;
  if (blink) return;
  ctx.beginPath();
  ctx.arc(k.x, k.y, k.r + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
  outlined(ctx, '#101030', look.color, 3);
  ctx.fillStyle = look.color;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(look.letter, k.x, k.y + 6);
}
