// Plain vector and circle helpers.

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);
export const touching = (a, b) => dist(a, b) < a.r + b.r;
export const lerp = (a, b, t) => a + (b - a) * t;

export function insideArena(p, arena, pad = 0) {
  return p.x > arena.x - pad && p.x < arena.x + arena.w + pad && p.y > arena.y - pad && p.y < arena.y + arena.h + pad;
}

export function keepInArena(p, arena) {
  p.x = clamp(p.x, arena.x + p.r, arena.x + arena.w - p.r);
  p.y = clamp(p.y, arena.y + p.r, arena.y + arena.h - p.r);
}

export function normalise(x, y) {
  const len = Math.hypot(x, y);
  return len === 0 ? { x: 0, y: 0 } : { x: x / len, y: y / len };
}
