// Entry point: owns the canvas, the fixed-step loop and the title / play / game-over flow.

import { H, STEP, W } from './config.js';
import { createInput } from './input.js';
import { beginRun, createWorld, stepWorld } from './world.js';
import { renderWorld } from './render.js';
import { drawGameOver, drawPaused, drawTitle } from './screens.js';
import { musicTick, toggleMute, unlockAudio } from './audio.js';
import { buildScene, shotParams } from './shots.js';

const BEST_KEY = 'prism-rush-best';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage may be blocked */ }
}

function draw(g, paused) {
  renderWorld(ctx, g);
  if (g.mode === 'title') drawTitle(ctx, g);
  if (g.mode === 'over') drawGameOver(ctx, g);
  if (paused) drawPaused(ctx);
}

function startShotScene(params) {
  const g = buildScene(params.name, params.seed);
  draw(g, false);
  window.__shotHit = g.sceneHit !== false;
  window.__shotReady = true;
}

function startGame() {
  const input = createInput(canvas, W, H);
  let world = createWorld(Date.now() >>> 0, loadBest());
  let paused = false;
  let accumulator = 0;
  let last = performance.now();

  function restart() {
    unlockAudio();
    const best = world.best;
    world = createWorld(Date.now() >>> 0, best);
    beginRun(world);
  }

  function frame(now) {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (input.mutePressed()) toggleMute();
    if (input.pausePressed() && world.mode === 'play') paused = !paused;

    if (world.mode === 'title') {
      if (input.confirmPressed()) restart();
    } else if (world.mode === 'over') {
      if (input.confirmPressed() && world.time - world.overAt > 0.5) restart();
    }

    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (paused) continue;
      const wasPlaying = world.mode === 'play';
      stepWorld(world, input.read());
      if (wasPlaying && world.mode === 'over' && world.newBest) saveBest(world.best);
    }
    musicTick(world.wave, world.mode === 'play' && !paused);
    draw(world, paused);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const shot = shotParams();
if (shot) startShotScene(shot); else startGame();
