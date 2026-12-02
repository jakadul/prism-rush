// Tuning numbers and the palette. Nothing here runs; every other module reads from it.

export const W = 960;
export const H = 600;

// The playfield sits between the score bar on top and the meter strip below.
export const ARENA = { x: 16, y: 66, w: 928, h: 486 };

export const STEP = 1 / 60;

export const COLORS = {
  bg: '#110d24',
  bgEdge: '#06040f',
  facet: '#2a2350',
  text: '#f7f4ff',
  dim: '#9a93c4',
  glass: '#e9f6ff',
  shot: '#ffffff',
  bolt: '#ff3fd2',
  ink: '#07040e',
  gold: '#ffc233',
  good: '#6dff8f',
  pulse: '#c9b6ff',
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
  perChain: 0.15,
  holdTime: 2.4,
  decayPerSecond: 0.7,
  maxMultiplier: 8,
};

// Shades: creatures of ink that drink light. Each one is born red, green or blue (see spectrum.js).
export const ENEMY_SPECS = {
  blot: { radius: 13, hp: 1, points: 100, speed: 72, cost: 1, label: 'BLOT', note: 'creeps toward you' },
  streak: { radius: 12, hp: 1, points: 150, speed: 560, cost: 2, label: 'STREAK', note: 'aims, then charges' },
  umbra: { radius: 21, hp: 4, points: 250, speed: 58, cost: 3, label: 'UMBRA', note: 'bursts into motes' },
  mote: { radius: 8, hp: 1, points: 60, speed: 150, cost: 0, label: 'MOTE', note: 'fast and small' },
  gloom: { radius: 16, hp: 3, points: 300, speed: 80, cost: 4, label: 'GLOOM', note: 'spits ink fans' },
  veil: { radius: 17, hp: 2, points: 400, speed: 64, cost: 3, label: 'VEIL', note: 'white passes through' },
  eclipse: { radius: 48, hp: 70, points: 3000, speed: 40, cost: 0, label: 'ECLIPSE', note: 'boss, every 5th wave' },
};

// Refraction: a white shot that strikes a shade splits into a red, a green and a blue ray.
// A ray only breaks a shade of its own hue; each further kill in the same beam raises the chain.
export const LIGHT = {
  whiteDamage: 1,
  rayDamage: 3,
  raySpeed: 760,
  rayLife: 0.42,
  raySpread: 0.42,
  chainCap: 8,
  eclipseRayDamage: 4,
  eclipseHueTime: 3.5,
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
