// STARFALL HARVEST — boot and main loop. Wires the canvas, input, sound
// and world together, runs the game at the display's refresh rate, and
// freezes on a staged frame when ?shot= is present.
import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { renderWorld } from './render.js';
import { isShotMode, stageShot } from './shots.js';
import { createWorld, startGame, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const audio = createAudio();
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);

let world = createWorld(seed);
try {
  world.best = Number(window.localStorage.getItem('starfall-harvest-best') || 0);
} catch {
  world.best = 0;
}

world.onEvent = (name) => {
  if (name === 'catch') audio.catchShard(world.combo);
  else if (name === 'golden') audio.catchGolden();
  else if (name === 'graze') audio.graze();
  else if (name === 'bomb') audio.bombHit();
  else if (name === 'powerup') audio.powerUp();
  else if (name === 'waveClear') audio.waveClear();
  else if (name === 'waveStart') audio.waveStart();
  else if (name === 'gameOver') {
    audio.gameOver();
    try {
      window.localStorage.setItem('starfall-harvest-best', String(world.best));
    } catch {
      // Best score is a nicety; a blocked store must never break the game.
    }
  }
};

function handlePressed(pressed) {
  if (pressed.mute) {
    world.muted = audio.toggleMute();
  }
  if (world.mode === 'title' && pressed.start) {
    audio.unlock();
    startGame(world);
  } else if (world.mode === 'playing' && pressed.pause) {
    world.mode = 'paused';
  } else if (world.mode === 'paused' && (pressed.pause || pressed.start)) {
    world.mode = 'playing';
  } else if (world.mode === 'gameover' && (pressed.restart || pressed.start)) {
    audio.unlock();
    startGame(world);
  }
}

if (isShotMode()) {
  // Staged screenshot: one frozen frame, no loop, no input.
  const staged = stageShot(world);
  if (staged) world = staged;
  renderWorld(ctx, world);
  document.title = 'STARFALL HARVEST — staged frame';
} else {
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    handlePressed(input.consume());
    stepWorld(world, input, dt);
    renderWorld(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
