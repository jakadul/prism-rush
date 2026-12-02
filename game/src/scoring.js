// The risk economy: heat -> multiplier, points for kills, prism chains, grazes and cleared ink.

import { HEAT, POINTS } from './config.js';

export function makeScore() {
  return { score: 0, heat: 0, idle: 0, kills: 0, bestMult: 1, grazes: 0, closeKills: 0, prismKills: 0, bestChain: 1 };
}

export function multiplier(s) {
  return Math.min(HEAT.maxMultiplier, 1 + Math.floor(s.heat));
}

export function addHeat(s, amount) {
  s.heat = Math.min(HEAT.maxMultiplier, s.heat + amount);
  s.idle = 0;
  s.bestMult = Math.max(s.bestMult, multiplier(s));
}

export function dropHeat(s) {
  s.heat = 0;
}

export function tickHeat(s, dt) {
  s.idle += dt;
  if (s.idle > HEAT.holdTime) s.heat = Math.max(0, s.heat - HEAT.decayPerSecond * dt);
}

// Returns the points awarded so the caller can show a floating label.
// chain 0 is a plain kill; a kill by a refracted ray at chain n pays (n + 1) times over.
export function awardKill(s, basePoints, close, chain = 0) {
  const mult = multiplier(s);
  const points = Math.round(basePoints * mult * (close ? POINTS.closeMultiplier : 1) * (1 + chain));
  s.score += points;
  s.kills++;
  if (close) s.closeKills++;
  if (chain > 0) { s.prismKills++; s.bestChain = Math.max(s.bestChain, chain + 1); }
  addHeat(s, HEAT.perKill + (close ? HEAT.perClose : 0) + chain * HEAT.perChain);
  return points;
}

export function awardGraze(s) {
  const points = POINTS.graze * multiplier(s);
  s.score += points;
  s.grazes++;
  addHeat(s, HEAT.perGraze);
  return points;
}

export function awardBulletCleared(s) {
  const points = POINTS.bulletCleared * multiplier(s);
  s.score += points;
  return points;
}

export function awardBonus(s, points) {
  s.score += points;
}
