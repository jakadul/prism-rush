// Synthesised sound effects and a bass line, all from Web Audio oscillators. No audio files.

let ctx = null;
let master = null;
let muted = false;
let nextBeat = 0;
let beatIndex = 0;

const BASS = [55, 55, 82.4, 55, 65.4, 65.4, 98, 65.4];

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.35;
  master.connect(ctx.destination);
  nextBeat = ctx.currentTime + 0.1;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.35;
  return muted;
}

function tone(freq, length, type, volume, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function noise(length, volume, highpass) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const size = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  filter.type = 'highpass';
  filter.frequency.value = highpass;
  gain.gain.value = volume;
  src.buffer = buffer;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

const EFFECTS = {
  shoot: () => tone(1320, 0.04, 'sine', 0.035, 990),
  ray: () => tone(1760, 0.05, 'triangle', 0.04, 2400),
  chain: () => { tone(784, 0.08, 'triangle', 0.08, 1568); setTimeout(() => tone(1175, 0.12, 'sine', 0.07), 60); },
  hit: () => tone(300, 0.05, 'triangle', 0.08, 200),
  kill: () => { noise(0.18, 0.18, 600); tone(220, 0.15, 'sawtooth', 0.08, 70); },
  bigKill: () => { noise(0.5, 0.3, 200); tone(140, 0.45, 'sawtooth', 0.14, 40); },
  graze: () => tone(1400, 0.04, 'sine', 0.06, 1800),
  pickup: () => { tone(660, 0.08, 'square', 0.08); setTimeout(() => tone(990, 0.12, 'square', 0.08), 70); },
  dash: () => tone(180, 0.14, 'sawtooth', 0.08, 700),
  pulse: () => { tone(90, 0.5, 'sine', 0.3, 400); noise(0.4, 0.2, 1500); },
  hurt: () => { noise(0.5, 0.35, 100); tone(200, 0.5, 'sawtooth', 0.2, 40); },
  warn: () => tone(500, 0.06, 'triangle', 0.04, 600),
  wave: () => { tone(440, 0.1, 'square', 0.08); setTimeout(() => tone(660, 0.1, 'square', 0.08), 90); setTimeout(() => tone(880, 0.2, 'square', 0.08), 180); },
  over: () => { tone(330, 0.3, 'sawtooth', 0.15, 120); setTimeout(() => tone(165, 0.7, 'sawtooth', 0.15, 50), 250); },
};

export function sfx(name) {
  if (EFFECTS[name]) EFFECTS[name]();
}

// Schedules the bass line a little ahead; the pace rises with the wave number.
export function musicTick(wave, playing) {
  if (!ctx || !playing) return;
  const gap = Math.max(0.16, 0.28 - wave * 0.01);
  while (nextBeat < ctx.currentTime + 0.2) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = BASS[beatIndex % BASS.length] * (wave >= 5 ? 2 : 1);
    gain.gain.setValueAtTime(0.1, nextBeat);
    gain.gain.exponentialRampToValueAtTime(0.0001, nextBeat + gap * 0.9);
    osc.connect(gain).connect(master);
    osc.start(nextBeat);
    osc.stop(nextBeat + gap);
    nextBeat += gap;
    beatIndex++;
  }
}
