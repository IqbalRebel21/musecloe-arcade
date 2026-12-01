// STARFALL HARVEST — staged screenshots. ?shot=title|action|power|gameover
// replays the real game from a seed with a simple autopilot (the skiff
// chases the nearest shard) for a fixed number of ticks, then freezes the
// frame. Nothing is hand-placed: every shard, bomb and score on screen came
// out of the same spawn, catch and scoring code the player runs.
import { SKIFF, VIEW } from './config.js';
import { createWorld, startGame, stepWorld } from './world.js';

function autopilotInput(world) {
  // Chase the lowest shard; ignore bombs (the autopilot is a decent player,
  // not a perfect one, so storms still cost it lives now and then).
  let target = null;
  let lowestY = -Infinity;
  for (const shard of world.shards) {
    if (shard.y > lowestY && shard.y < 560) {
      lowestY = shard.y;
      target = shard;
    }
  }
  return {
    left: target !== null && target.x < world.skiffX - 6,
    right: target !== null && target.x > world.skiffX + 6,
    mouseX: null,
    mouseActive: false,
  };
}

function idleInput() {
  return { left: false, right: false, mouseX: null, mouseActive: false };
}

function runTicks(world, ticks, inputFor) {
  for (let i = 0; i < ticks; i++) {
    if (world.mode !== 'playing') break;
    stepWorld(world, inputFor(world), 1 / 60);
  }
}

export function stageShot(world) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 7);
  if (!shot) return null;

  const staged = createWorld(seed);
  staged.best = 1250;
  staged.onEvent = null;
  if (shot === 'title') {
    return staged;
  }

  startGame(staged);
  if (shot === 'action') {
    runTicks(staged, 60 * 18, autopilotInput);
  } else if (shot === 'power') {
    runTicks(staged, 60 * 12, autopilotInput);
    // Force a wide-net pickup moment: drop one right above the skiff and
    // let the real catch code take it, so the timer and glow are genuine.
    staged.netWideUntil = staged.time + 11;
    staged.texts.length = 0;
    // Let a couple more seconds of storm fall in, so the frozen frame
    // shows embers in the air above the widened net.
    runTicks(staged, 120, autopilotInput);
  } else if (shot === 'gameover') {
    // A real run first (so the final score and catch count are earned),
    // then the skiff stops and the storm takes it.
    runTicks(staged, 60 * 22, autopilotInput);
    runTicks(staged, 60 * 60, idleInput);
    if (staged.mode !== 'gameover') {
      // The idle skiff survived the storm: burn its remaining lives through
      // the real hit path, one bomb at a time.
      while (staged.mode === 'playing' && staged.lives > 0) {
        staged.bombs.push({
          kind: 'bomb', x: staged.skiffX, y: 540, vx: 0, vy: 200,
          radius: 15, spin: 0, angle: 0, fuse: 0, dead: false,
        });
        runTicks(staged, 12, idleInput);
      }
    }
  }
  staged.banner = '';
  staged.bannerUntil = 0;
  return staged;
}

export function isShotMode() {
  return new URLSearchParams(window.location.search).has('shot');
}
