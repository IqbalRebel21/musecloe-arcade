// STARFALL HARVEST — falling things. Shards are the catch, bombs are the
// death, golden shards are the risk, power-ups are the reward. Each factory
// returns a plain object; update and draw live beside it.
import { FALL, POWER, VIEW } from './config.js';

export function makeShard(random, wave, kind) {
  const golden = kind === 'golden';
  const speed = golden
    ? FALL.goldenSpeed + wave * 6
    : Math.min(
        FALL.shardBaseSpeed + wave * FALL.shardSpeedPerWave + random.range(-20, 60),
        FALL.maxFallSpeed,
      );
  return {
    kind: golden ? 'golden' : 'shard',
    x: random.range(30, VIEW.width - 30),
    y: -24,
    vx: golden ? random.range(-90, 90) : random.range(-14, 14),
    vy: speed,
    radius: golden ? 15 : 11,
    spin: random.range(-2.4, 2.4),
    angle: random.range(0, Math.PI * 2),
    wobble: golden ? random.range(0, Math.PI * 2) : 0,
    wobbleSpeed: golden ? random.range(2.2, 3.4) : 0,
    grazed: false,
    dead: false,
  };
}

export function makeBomb(random, wave) {
  return {
    kind: 'bomb',
    x: random.range(30, VIEW.width - 30),
    y: -26,
    vx: random.range(-30, 30),
    vy: Math.min(
      FALL.bombBaseSpeed + wave * FALL.bombSpeedPerWave + random.range(0, 50),
      FALL.maxFallSpeed,
    ),
    radius: 15,
    spin: random.range(-1.6, 1.6),
    angle: random.range(0, Math.PI * 2),
    fuse: random.range(0, Math.PI * 2),
    dead: false,
  };
}

export function makePowerup(random, kind) {
  return {
    kind: 'powerup',
    power: kind,
    x: random.range(40, VIEW.width - 40),
    y: -22,
    vx: 0,
    vy: 130,
    radius: 14,
    spin: 1.2,
    angle: 0,
    dead: false,
  };
}

export function makeParticle(x, y, color, speed, life, size) {
  const angle = Math.random() * Math.PI * 2;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed * (0.4 + Math.random() * 0.8),
    vy: Math.sin(angle) * speed * (0.4 + Math.random() * 0.8) - speed * 0.3,
    color,
    life,
    maxLife: life,
    size,
    dead: false,
  };
}

export function makeFloatText(x, y, text, color, size) {
  return { x, y, text, color, size: size || 16, life: 0.9, maxLife: 0.9, dead: false };
}

export function updateFaller(entity, dt, slowFactor) {
  entity.y += entity.vy * slowFactor * dt;
  entity.x += entity.vx * dt;
  if (entity.kind === 'golden') {
    entity.wobble += entity.wobbleSpeed * dt;
    entity.x += Math.sin(entity.wobble) * 70 * dt;
  }
  entity.angle += entity.spin * dt;
  if (entity.x < 16) entity.x = 16;
  if (entity.x > VIEW.width - 16) entity.x = VIEW.width - 16;
}

export function updateParticle(particle, dt) {
  particle.x += particle.vx * dt;
  particle.y += particle.vy * dt;
  particle.vy += 260 * dt;
  particle.life -= dt;
  if (particle.life <= 0) particle.dead = true;
}

export function updateFloatText(text, dt) {
  text.y -= 42 * dt;
  text.life -= dt;
  if (text.life <= 0) text.dead = true;
}

export function nextPowerupKind(kills, random) {
  // Power-ups cycle through the kinds in order, so a run never starves on
  // one kind; the extra-life kind only appears every fourth drop.
  const cycle = Math.floor(kills / POWER.powerupEveryKills) % POWER.kinds.length;
  const kind = POWER.kinds[cycle];
  if (kind === 'life' && random.chance(0.5)) return 'net';
  return kind;
}
