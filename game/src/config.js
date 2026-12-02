// Tuning numbers and the palette. Nothing here runs; every other module reads from it.

export const W = 960;
export const H = 600;

// The playfield sits between the score bar on top and the meter strip below.
export const ARENA = { x: 16, y: 66, w: 928, h: 486 };

export const STEP = 1 / 60;

export const COLORS = {
  bg: '#0a0b1e',
  grid: '#15183a',
  wall: '#3b4cff',
  text: '#f4f6ff',
  dim: '#8c93c9',
  player: '#35f2ff',
  shot: '#fff36b',
  bolt: '#ff4d6d',
  gold: '#ffc233',
  good: '#6dff8f',
  pulse: '#ff7bf2',
};

export const PLAYER = {
  radius: 11,
  speed: 255,
  fireEvery: 0.12,
  shotSpeed: 640,
  shotLife: 0.9,
  lives: 3,
  invulnerable: 1.9,
  dashSpeed: 780,
  dashTime: 0.14,
  dashCooldown: 1.5,
  pulseRadius: 210,
  pulseDamage: 5,
  pulseMax: 100,
  grazeRadius: 30,
  grazeCharge: 4,
  closeKillRange: 150,
  overdriveTime: 7,
};

// Heat builds with kills and grazes, decays when idle; the multiplier is 1 + whole heat.
export const HEAT = {
  perKill: 0.4,
  perGraze: 0.12,
  perClose: 0.25,
  holdTime: 2.4,
  decayPerSecond: 0.7,
  maxMultiplier: 8,
};

export const ENEMY_SPECS = {
  drifter: { radius: 12, hp: 1, points: 100, speed: 72, cost: 1, color: '#ff4d9d', label: 'DRIFTER', note: 'homes in slowly' },
  darter: { radius: 11, hp: 1, points: 150, speed: 560, cost: 2, color: '#ffb020', label: 'DARTER', note: 'aims, then charges' },
  splitter: { radius: 20, hp: 4, points: 250, speed: 58, cost: 3, color: '#27e1ff', label: 'SPLITTER', note: 'breaks into shards' },
  shard: { radius: 8, hp: 1, points: 60, speed: 150, cost: 0, color: '#9af4ff', label: 'SHARD', note: 'fast and small' },
  gunner: { radius: 15, hp: 3, points: 300, speed: 80, cost: 4, color: '#b46bff', label: 'GUNNER', note: 'fires a 3-bolt fan' },
  warden: { radius: 46, hp: 70, points: 3000, speed: 40, cost: 0, color: '#9dff4a', label: 'WARDEN', note: 'boss, every 5th wave' },
};

export const WAVE = {
  bossEvery: 5,
  baseBudget: 5,
  budgetPerWave: 3.6,
  warnTime: 0.9,
  clearBanner: 2.2,
  clearBonus: 500,
  flawlessBonus: 1000,
};

export const POINTS = { graze: 20, bulletCleared: 25, closeMultiplier: 2 };
