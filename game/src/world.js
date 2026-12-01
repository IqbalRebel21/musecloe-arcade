// STARFALL HARVEST — the game itself: state machine, storm waves,
// catching, scoring, combo, lives and power-ups. Pure rules; render.js
// draws whatever this holds, and shots.js stages it through the same code.
import { FALL, LIVES, POWER, SCORE, SKIFF, SPAWN, VIEW } from './config.js';
import { makeRandom } from './random.js';
import {
  makeBomb,
  makeFloatText,
  makeParticle,
  makePowerup,
  makeShard,
  nextPowerupKind,
  updateFaller,
  updateFloatText,
  updateParticle,
} from './entities.js';

export function createWorld(seed) {
  const random = makeRandom(seed >>> 0 || 7);
  const world = {
    seed,
    mode: 'title',
    score: 0,
    best: 0,
    lives: LIVES.start,
    wave: 1,
    combo: 1,
    comboKills: 0,
    kills: 0,
    missed: 0,
    caught: 0,
    grazes: 0,
    skiffX: VIEW.width / 2,
    skiffVx: 0,
    netWideUntil: 0,
    magnetUntil: 0,
    slowUntil: 0,
    time: 0,
    waveTime: 0,
    spawnTimer: 0,
    waveQuota: 0,
    waveSpawned: 0,
    waveCleared: false,
    banner: '',
    bannerUntil: 0,
    shake: 0,
    flash: 0,
    shards: [],
    bombs: [],
    powerups: [],
    particles: [],
    texts: [],
    stars: [],
    muted: false,
    onEvent: null,
  };

  for (let i = 0; i < 90; i++) {
    world.stars.push({
      x: random.range(0, VIEW.width),
      y: random.range(0, VIEW.height * 0.62),
      r: random.range(0.6, 2.1),
      tw: random.range(0, Math.PI * 2),
      speed: random.range(0.4, 1.6),
    });
  }
  return world;
}

export function waveQuotaFor(wave) {
  return 14 + wave * 6;
}

export function spawnIntervalFor(wave) {
  return Math.max(SPAWN.baseInterval - wave * SPAWN.intervalPerWave, SPAWN.minInterval);
}

export function startWave(world) {
  world.waveQuota = waveQuotaFor(world.wave);
  world.waveSpawned = 0;
  world.waveCleared = false;
  world.waveTime = 0;
  world.spawnTimer = 0.4;
  world.banner = `STORM ${world.wave}`;
  world.bannerUntil = world.time + 1.6;
  if (world.onEvent) world.onEvent('waveStart');
}

export function startGame(world) {
  world.mode = 'playing';
  world.score = 0;
  world.lives = LIVES.start;
  world.wave = 1;
  world.combo = 1;
  world.comboKills = 0;
  world.kills = 0;
  world.missed = 0;
  world.caught = 0;
  world.grazes = 0;
  world.skiffX = VIEW.width / 2;
  world.skiffVx = 0;
  world.netWideUntil = 0;
  world.magnetUntil = 0;
  world.slowUntil = 0;
  world.time = 0;
  world.shards = [];
  world.bombs = [];
  world.powerups = [];
  world.particles = [];
  world.texts = [];
  startWave(world);
}

function emit(world, name, data) {
  if (world.onEvent) world.onEvent(name, data);
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    world.particles.push(makeParticle(x, y, color, speed, 0.5 + Math.random() * 0.4, 2 + Math.random() * 3));
  }
}

function addScore(world, base, x, y, label) {
  const gained = base * world.combo;
  world.score += gained;
  world.texts.push(makeFloatText(x, y, `+${gained}${label ? ' ' + label : ''}`, '#fff3c4', 17));
  return gained;
}

function raiseCombo(world) {
  world.comboKills += 1;
  const next = 1 + Math.floor(world.comboKills / SCORE.comboStepKills);
  world.combo = Math.min(next, SCORE.comboMax);
}

function resetCombo(world) {
  world.combo = 1;
  world.comboKills = 0;
}

export function catchShard(world, shard) {
  shard.dead = true;
  world.caught += 1;
  world.kills += 1;
  raiseCombo(world);
  if (shard.kind === 'golden') {
    addScore(world, SCORE.golden, shard.x, shard.y - 10, 'GOLDEN');
    burst(world, shard.x, shard.y, '#ffe95e', 22, 260);
    emit(world, 'golden');
  } else {
    addScore(world, SCORE.shard, shard.x, shard.y - 10, world.combo > 1 ? `x${world.combo}` : '');
    burst(world, shard.x, shard.y, '#ffb347', 10, 170);
    emit(world, 'catch');
  }
  if (world.kills % POWER.powerupEveryKills === 0) {
    const kind = nextPowerupKind(world.kills, makeRandom((world.seed + world.kills) >>> 0));
    world.powerups.push(makePowerup(makeRandom((world.seed * 31 + world.kills) >>> 0), kind));
  }
}

export function catchPowerup(world, powerup) {
  powerup.dead = true;
  const now = world.time;
  if (powerup.power === 'net') {
    world.netWideUntil = now + POWER.netSeconds;
    world.texts.push(makeFloatText(world.skiffX, SKIFF.y - 40, 'WIDE NET!', '#8ef7ff', 20));
  } else if (powerup.power === 'magnet') {
    world.magnetUntil = now + POWER.magnetSeconds;
    world.texts.push(makeFloatText(world.skiffX, SKIFF.y - 40, 'MAGNET!', '#8ef7ff', 20));
  } else if (powerup.power === 'slow') {
    world.slowUntil = now + POWER.slowSeconds;
    world.texts.push(makeFloatText(world.skiffX, SKIFF.y - 40, 'SLOW STORM!', '#8ef7ff', 20));
  } else if (powerup.power === 'life') {
    if (world.lives < LIVES.max) {
      world.lives += 1;
      world.texts.push(makeFloatText(world.skiffX, SKIFF.y - 40, '+1 SKIFF!', '#7dff9e', 20));
    } else {
      addScore(world, 500, world.skiffX, SKIFF.y - 40, 'FULL CREW');
    }
  }
  burst(world, powerup.x, powerup.y, '#8ef7ff', 16, 200);
  emit(world, 'powerup');
}

export function hitBomb(world, bomb) {
  bomb.dead = true;
  world.lives -= 1;
  world.shake = 0.45;
  world.flash = 0.35;
  resetCombo(world);
  burst(world, bomb.x, bomb.y, '#ff4d6d', 30, 320);
  burst(world, bomb.x, bomb.y, '#ffd166', 14, 220);
  if (world.lives <= 0) {
    endGame(world);
    emit(world, 'gameOver');
  } else {
    emit(world, 'bomb');
  }
}

function endGame(world) {
  world.mode = 'gameover';
  world.best = Math.max(world.best, world.score);
  world.banner = '';
}

function missShard(world, shard) {
  shard.dead = true;
  world.missed += 1;
  if (world.combo > 1) {
    world.texts.push(makeFloatText(shard.x, VIEW.height - 60, 'COMBO LOST', '#ff8fa3', 15));
  }
  resetCombo(world);
}

function skiffHalfWidth(world) {
  return (world.time < world.netWideUntil ? SKIFF.width * 1.6 : SKIFF.width) / 2;
}

function moveSkiff(world, input, dt) {
  const target = input.mouseActive && input.mouseX !== null ? input.mouseX : null;
  let accel = 0;
  if (input.left) accel -= SKIFF.accel;
  if (input.right) accel += SKIFF.accel;
  if (target !== null) {
    const diff = target - world.skiffX;
    if (Math.abs(diff) > 4) {
      accel = Math.max(-SKIFF.accel, Math.min(SKIFF.accel, diff * 14));
    } else {
      world.skiffVx *= 0.8;
    }
  }
  world.skiffVx += accel * dt;
  world.skiffVx *= Math.pow(SKIFF.friction, dt * 60);
  world.skiffVx = Math.max(-SKIFF.speed, Math.min(SKIFF.speed, world.skiffVx));
  world.skiffX += world.skiffVx * dt;
  const half = skiffHalfWidth(world);
  if (world.skiffX < half) {
    world.skiffX = half;
    world.skiffVx = 0;
  }
  if (world.skiffX > VIEW.width - half) {
    world.skiffX = VIEW.width - half;
    world.skiffVx = 0;
  }
}

function spawnStorm(world, dt) {
  world.spawnTimer -= dt;
  if (world.spawnTimer > 0 || world.waveSpawned >= world.waveQuota) return;
  world.spawnTimer = spawnIntervalFor(world.wave) * (0.75 + Math.random() * 0.5);
  world.waveSpawned += 1;
  const random = makeRandom(((world.seed * 7919 + world.wave * 131 + world.waveSpawned * 17) >>> 0));
  const surge = world.wave >= SPAWN.surgeFromWave && world.waveSpawned % 5 === 0;
  const count = surge ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const roll = random.next();
    const bombChance = Math.min(
      SPAWN.bombChanceBase + world.wave * SPAWN.bombChancePerWave,
      SPAWN.bombChanceMax,
    );
    if (roll < bombChance) {
      world.bombs.push(makeBomb(random, world.wave));
    } else if (roll < bombChance + SPAWN.goldenChance) {
      world.shards.push(makeShard(random, world.wave, 'golden'));
    } else {
      world.shards.push(makeShard(random, world.wave, 'shard'));
    }
  }
}

function catchLineY() {
  return SKIFF.y - 6;
}

function updatePlaying(world, input, dt) {
  const slow = world.time < world.slowUntil ? 0.45 : 1;
  moveSkiff(world, input, dt);
  spawnStorm(world, dt);

  const half = skiffHalfWidth(world);
  const catchY = catchLineY();
  const magnet = world.time < world.magnetUntil;

  for (const shard of world.shards) {
    updateFaller(shard, dt, slow);
    if (magnet && shard.y < catchY && shard.y > catchY - 170) {
      shard.x += (world.skiffX - shard.x) * 3.2 * dt;
    }
    const dx = Math.abs(shard.x - world.skiffX);
    if (!shard.dead && shard.y >= catchY - 8 && shard.y <= catchY + 16 && dx <= half + shard.radius) {
      catchShard(world, shard);
    } else if (!shard.dead && !shard.grazed && shard.y > catchY + 16 && shard.y < catchY + 46 && dx <= half + shard.radius + 26 && dx > half + shard.radius) {
      shard.grazed = true;
      world.grazes += 1;
      addScore(world, SCORE.graze, shard.x, shard.y, 'GRAZE');
      emit(world, 'graze');
    } else if (!shard.dead && shard.y > VIEW.height + 30) {
      missShard(world, shard);
    }
  }

  for (const bomb of world.bombs) {
    updateFaller(bomb, dt, slow);
    bomb.fuse += dt * 6;
    const dx = Math.abs(bomb.x - world.skiffX);
    if (!bomb.dead && bomb.y >= catchY - 6 && bomb.y <= catchY + 18 && dx <= half + bomb.radius - 4) {
      hitBomb(world, bomb);
    } else if (!bomb.dead && bomb.y > VIEW.height + 30) {
      bomb.dead = true;
    }
    if (world.mode !== 'playing') return;
  }

  for (const powerup of world.powerups) {
    updateFaller(powerup, dt, slow);
    const dx = Math.abs(powerup.x - world.skiffX);
    if (!powerup.dead && powerup.y >= catchY - 8 && powerup.y <= catchY + 18 && dx <= half + powerup.radius) {
      catchPowerup(world, powerup);
    } else if (!powerup.dead && powerup.y > VIEW.height + 30) {
      powerup.dead = true;
    }
  }

  world.shards = world.shards.filter((s) => !s.dead);
  world.bombs = world.bombs.filter((b) => !b.dead);
  world.powerups = world.powerups.filter((p) => !p.dead);

  if (
    !world.waveCleared &&
    world.waveSpawned >= world.waveQuota &&
    world.shards.length === 0 &&
    world.bombs.length === 0 &&
    world.powerups.length === 0
  ) {
    world.waveCleared = true;
    const bonus = SCORE.waveBonusPerWave * world.wave;
    world.score += bonus;
    world.texts.push(makeFloatText(VIEW.width / 2, 200, `STORM ${world.wave} CLEAR! +${bonus}`, '#7dff9e', 24));
    emit(world, 'waveClear');
    world.wave += 1;
    startWave(world);
  }
}

function updateParticles(world, dt) {
  for (const particle of world.particles) updateParticle(particle, dt);
  world.particles = world.particles.filter((p) => !p.dead);
  for (const text of world.texts) updateFloatText(text, dt);
  world.texts = world.texts.filter((t) => !t.dead);
  for (const star of world.stars) {
    star.tw += dt * star.speed;
    star.y += dt * 2;
    if (star.y > VIEW.height * 0.62) star.y = 0;
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt);
}

// One fixed step of the game. Input is the live input object, or a scripted
// one for staged screenshots; dt is clamped so a tab switch cannot jump it.
export function stepWorld(world, input, dt) {
  const clamped = Math.min(Math.max(dt, 0), 0.05);
  world.time += clamped;
  if (world.mode === 'playing') {
    world.waveTime += clamped;
    updatePlaying(world, input, clamped);
  } else if (world.mode === 'title') {
    moveSkiff(world, { left: false, right: false, mouseX: null, mouseActive: false }, clamped);
  }
  updateParticles(world, clamped);
  if (world.bannerUntil && world.time > world.bannerUntil) {
    world.banner = '';
    world.bannerUntil = 0;
  }
}
