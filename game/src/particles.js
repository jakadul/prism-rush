// Sparks, rings and floating score labels. Pure visuals: nothing here affects play.

export function burst(g, x, y, color, count, speed, life = 0.5) {
  for (let i = 0; i < count; i++) {
    const a = g.fx.next() * Math.PI * 2;
    const v = speed * (0.3 + g.fx.next() * 0.7);
    g.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, size: 2 + g.fx.next() * 3, color });
  }
}

export function ring(g, x, y, color, radius, life = 0.4) {
  g.rings.push({ x, y, color, radius, life, max: life });
}

export function floater(g, x, y, text, color, big = false) {
  // Fresh labels never print over each other: a new one steps above any young label in its way.
  let fy = y;
  for (let tries = 0; tries < 6; tries++) {
    const clash = g.floaters.some((f) => f.life > f.max * 0.45 && Math.abs(f.y - fy) < 20 && Math.abs(f.x - x) < 130);
    if (!clash) break;
    fy -= 22;
  }
  g.floaters.push({ x, y: fy, text, color, life: 0.9, max: 0.9, big });
}

export function shake(g, amount) {
  g.shakeAmount = Math.max(g.shakeAmount, amount);
}

export function updateEffects(g, dt) {
  for (const p of g.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
  }
  for (const r of g.rings) r.life -= dt;
  for (const f of g.floaters) { f.y -= 34 * dt; f.life -= dt; }
  g.particles = g.particles.filter((p) => p.life > 0);
  g.rings = g.rings.filter((r) => r.life > 0);
  g.floaters = g.floaters.filter((f) => f.life > 0);
  g.shakeAmount = Math.max(0, g.shakeAmount - dt * 30);
}
