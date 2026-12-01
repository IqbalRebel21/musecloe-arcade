// STARFALL HARVEST — tuning constants. One place for every number the
// game balances on, so a wave's feel can be retuned without touching logic.
export const VIEW = { width: 960, height: 640 };

export const SKIFF = {
  width: 92,
  height: 26,
  y: 592,
  speed: 560,
  accel: 4200,
  friction: 0.86,
};

export const FALL = {
  shardBaseSpeed: 170,
  shardSpeedPerWave: 16,
  bombBaseSpeed: 170,
  bombSpeedPerWave: 14,
  goldenSpeed: 300,
  maxFallSpeed: 520,
};

export const SPAWN = {
  baseInterval: 0.45,
  minInterval: 0.2,
  intervalPerWave: 0.035,
  bombChanceBase: 0.14,
  bombChancePerWave: 0.012,
  bombChanceMax: 0.34,
  goldenChance: 0.05,
  powerupEveryKills: 14,
  surgeFromWave: 5,
};

export const SCORE = {
  shard: 10,
  golden: 100,
  graze: 25,
  waveBonusPerWave: 250,
  comboMax: 8,
  comboStepKills: 4,
};

export const LIVES = { start: 3, max: 4 };

export const POWER = {
  netSeconds: 12,
  magnetSeconds: 8,
  slowSeconds: 6,
  kinds: ['net', 'magnet', 'slow', 'life'],
};

export const COLORS = {
  skyTop: '#1b1040',
  skyMid: '#3b1d5e',
  skyLow: '#7a2d4d',
  horizon: '#ff9e57',
  shard: '#ffb347',
  shardCore: '#fff3c4',
  golden: '#ffe95e',
  bomb: '#ff4d6d',
  bombCore: '#3a0d1e',
  skiff: '#59d8ff',
  skiffTrim: '#b8f3ff',
  net: '#8ef7ff',
  text: '#fff7e6',
  dim: '#c9b8e8',
};
