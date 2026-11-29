// Rooftop Rumble — entry point: the game loop and its wiring.
// One clear job: own the canvas, the clock, and the input; everything else
// lives in its own file (config, moves, input, fighter, combat, effects,
// audio, render, shots). Runs at a fixed 60 Hz step so a match plays the
// same on every machine. With ?shot=<name> in the URL, the match is staged
// once and frozen for a screenshot instead of played.
import { VIEW } from './config.js';
import { Input } from './input.js';
import { Match } from './combat.js';
import { Effects } from './effects.js';
import { SoundBank } from './audio.js';
import { drawFrame } from './render.js';
import { stageShotFromURL } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input();
const effects = new Effects();
const sounds = new SoundBank();
const match = new Match(effects, sounds);

// First gesture unlocks synthesized audio (browsers gate AudioContext).
window.addEventListener('keydown', () => sounds.unlock(), { once: true });
window.addEventListener('pointerdown', () => sounds.unlock(), { once: true });

// Clicking the title screen starts the match, like pressing Enter.
canvas.addEventListener('pointerdown', () => {
  sounds.unlock();
  if (match.phase === 'title') {
    sounds.ui();
    match.startMatch();
  } else if (match.phase === 'matchEnd') {
    match.startMatch();
  }
});

const shotName = stageShotFromURL(match, effects);
const frozenShot = shotName !== null;

let lastTime = performance.now();
let accumulator = 0;
const STEP = 1000 / 60;
let time = 0;
let frames = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(100, now - lastTime);
  lastTime = now;
  if (frozenShot) {
    // A staged screenshot: paint the same composed frame every tick.
    time += 1;
    drawFrame(ctx, match, effects, time);
    if (frames === 0) document.title = 'done';
    frames++;
    input.endFrame();
    return;
  }
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    time += 1;
    frames++;
    // Sounds ride on state changes the match reports through the bank.
    const before = match.phase;
    match.update(input);
    if (before === 'title' && match.phase === 'intro') sounds.round();
    if (match.phase === 'intro' && match.phaseFrame === 60) sounds.round();
    effects.update();
    input.endFrame();
  }
  drawFrame(ctx, match, effects, time);
  if (frames === 30) document.title = 'done';
}

requestAnimationFrame(frame);

// Debug handle: the console can inspect the live match (never the judge).
window.__rooftop = { match, effects, input, sounds };
