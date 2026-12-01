// STARFALL HARVEST — all drawing. Canvas 2D, no images: sky, stars,
// mountains, the skiff, shards, bombs and the HUD are drawn in code, so the
// game needs no asset files at all.
import { COLORS, LIVES, SKIFF, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(0.82, COLORS.skyLow);
  g.addColorStop(1, COLORS.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Moon.
  ctx.save();
  ctx.fillStyle = '#ffeecf';
  ctx.shadowColor = '#ffdf9e';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.arc(812, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(214, 164, 110, 0.55)';
  ctx.beginPath();
  ctx.arc(800, 88, 7, 0, Math.PI * 2);
  ctx.arc(824, 104, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Twinkling stars.
  for (const star of world.stars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.tw));
    ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two ridges of hills on the horizon.
  ctx.fillStyle = '#241338';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.lineTo(x, 500 + Math.sin(x * 0.011 + 1.7) * 22);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#170b28';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW.width; x += 48) {
    ctx.lineTo(x, 548 + Math.sin(x * 0.017 + 4.2) * 16);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();

  // Ground glow where shards land.
  const ground = ctx.createLinearGradient(0, 560, 0, VIEW.height);
  ground.addColorStop(0, 'rgba(255, 158, 87, 0.16)');
  ground.addColorStop(1, 'rgba(255, 158, 87, 0)');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 560, VIEW.width, 80);
}

function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.angle);
  const golden = shard.kind === 'golden';
  ctx.shadowColor = golden ? COLORS.golden : COLORS.shard;
  ctx.shadowBlur = 16;
  ctx.fillStyle = golden ? COLORS.golden : COLORS.shard;
  const r = shard.radius;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.72, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.72, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.shardCore;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.45);
  ctx.lineTo(r * 0.32, 0);
  ctx.lineTo(0, r * 0.45);
  ctx.lineTo(-r * 0.32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBomb(ctx, bomb) {
  ctx.save();
  ctx.translate(bomb.x, bomb.y);
  const pulse = 0.5 + 0.5 * Math.sin(bomb.fuse);
  ctx.shadowColor = COLORS.bomb;
  ctx.shadowBlur = 14 + pulse * 10;
  ctx.fillStyle = COLORS.bombCore;
  ctx.beginPath();
  ctx.arc(0, 0, bomb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.bomb;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.rotate(bomb.angle);
  ctx.fillStyle = `rgba(255, 77, 109, ${0.55 + pulse * 0.45})`;
  ctx.beginPath();
  ctx.arc(0, 0, 4 + pulse * 3, 0, Math.PI * 2);
  ctx.fill();
  // Fuse spark.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -bomb.radius);
  ctx.quadraticCurveTo(6, -bomb.radius - 8, 10 + pulse * 3, -bomb.radius - 12);
  ctx.stroke();
  ctx.restore();
}

function drawPowerup(ctx, powerup) {
  ctx.save();
  ctx.translate(powerup.x, powerup.y);
  ctx.rotate(powerup.angle);
  ctx.shadowColor = '#8ef7ff';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#0e2a3a';
  ctx.strokeStyle = '#8ef7ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, powerup.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#eafdff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyph = { net: 'N', magnet: 'M', slow: 'S', life: '+' }[powerup.power] || '?';
  ctx.fillText(glyph, 0, 1);
  ctx.restore();
}

function drawSkiff(ctx, world) {
  const half = (world.time < world.netWideUntil ? SKIFF.width * 1.6 : SKIFF.width) / 2;
  const x = world.skiffX;
  const y = SKIFF.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = COLORS.skiff;
  ctx.shadowBlur = 18;
  // Hull.
  ctx.fillStyle = COLORS.skiff;
  ctx.beginPath();
  ctx.moveTo(-half, 4);
  ctx.quadraticCurveTo(-half, -12, 0, -14);
  ctx.quadraticCurveTo(half, -12, half, 4);
  ctx.quadraticCurveTo(half * 0.6, 12, 0, 12);
  ctx.quadraticCurveTo(-half * 0.6, 12, -half, 4);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  // Canopy.
  ctx.fillStyle = COLORS.skiffTrim;
  ctx.beginPath();
  ctx.ellipse(0, -6, half * 0.34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Net arms.
  ctx.strokeStyle = COLORS.net;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-half + 6, -2);
  ctx.lineTo(-half - 8, -18);
  ctx.moveTo(half - 6, -2);
  ctx.lineTo(half + 8, -18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-half - 8, -18);
  ctx.quadraticCurveTo(0, -30, half + 8, -18);
  ctx.stroke();
  // Thruster flame.
  const flicker = 8 + Math.random() * 8;
  ctx.fillStyle = 'rgba(255, 179, 71, 0.9)';
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.lineTo(0, 12 + flicker + 8);
  ctx.lineTo(10, 12);
  ctx.closePath();
  ctx.fill();
  if (world.time < world.magnetUntil) {
    ctx.strokeStyle = 'rgba(142, 247, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -10, half + 34, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const particle of world.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * alpha + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTexts(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const text of world.texts) {
    const alpha = Math.max(0, text.life / text.maxLife);
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${text.size}px system-ui, sans-serif`;
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'middle';
  // Lives, top-left corner: little skiffs.
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('SKIFFS', 18, 20);
  for (let i = 0; i < world.lives; i++) {
    const x = 20 + i * 26;
    ctx.fillStyle = COLORS.skiff;
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x + 9, 30);
    ctx.lineTo(x + 18, 40);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = world.lives; i < LIVES.max; i++) {
    const x = 20 + i * 26;
    ctx.strokeStyle = 'rgba(201, 184, 232, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x + 9, 30);
    ctx.lineTo(x + 18, 40);
    ctx.closePath();
    ctx.stroke();
  }

  // Score, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW.width / 2, 20);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 46);

  // Combo bar under the score.
  if (world.combo > 1) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, VIEW.width / 2, 76);
    ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
    ctx.fillRect(VIEW.width / 2 - 40, 88, 80, 5);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(VIEW.width / 2 - 40, 88, 80 * (world.comboKills % 4) / 4 + 4, 5);
  }

  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('STORM', VIEW.width - 18, 20);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(String(world.wave), VIEW.width - 18, 46);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`BEST ${world.best}`, VIEW.width - 18, 72);

  // Active power-up timers, bottom-left.
  let timerY = VIEW.height - 22;
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px system-ui, sans-serif';
  if (world.time < world.netWideUntil) {
    ctx.fillStyle = '#8ef7ff';
    ctx.fillText(`WIDE NET ${Math.ceil(world.netWideUntil - world.time)}s`, 18, timerY);
    timerY -= 20;
  }
  if (world.time < world.magnetUntil) {
    ctx.fillStyle = '#8ef7ff';
    ctx.fillText(`MAGNET ${Math.ceil(world.magnetUntil - world.time)}s`, 18, timerY);
    timerY -= 20;
  }
  if (world.time < world.slowUntil) {
    ctx.fillStyle = '#8ef7ff';
    ctx.fillText(`SLOW STORM ${Math.ceil(world.slowUntil - world.time)}s`, 18, timerY);
  }
}

function drawBanner(ctx, world) {
  if (!world.banner) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.shadowColor = '#ff9e57';
  ctx.shadowBlur = 28;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(world.banner, VIEW.width / 2, 210);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 8, 44, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#ffb347';
  ctx.shadowBlur = 30;
  ctx.fillText('STARFALL', VIEW.width / 2, 190);
  ctx.fillText('HARVEST', VIEW.width / 2, 258);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd166';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Catch the falling embers. Dodge the cinder bombs.', VIEW.width / 2, 318);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', VIEW.width / 2, 386);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('← → or mouse to steer  •  P pause  •  M mute', VIEW.width / 2, 424);
  ctx.fillText('Chain catches for a combo up to x8  •  Golden shards pay 10x', VIEW.width / 2, 450);
  ctx.restore();
}

function drawPaused(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 8, 44, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 300);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press P to keep harvesting', VIEW.width / 2, 348);
  ctx.restore();
}

function drawGameOver(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 8, 44, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff8fa3';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.shadowColor = '#ff4d6d';
  ctx.shadowBlur = 26;
  ctx.fillText('GAME OVER', VIEW.width / 2, 200);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 272);
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(String(world.score), VIEW.width / 2, 322);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Reached STORM ${world.wave}  •  Caught ${world.caught} embers  •  Best ${world.best}`, VIEW.width / 2, 384);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Press R or ENTER to harvest again', VIEW.width / 2, 428);
  ctx.restore();
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawSky(ctx, world);
  for (const shard of world.shards) drawShard(ctx, shard);
  for (const bomb of world.bombs) drawBomb(ctx, bomb);
  for (const powerup of world.powerups) drawPowerup(ctx, powerup);
  drawSkiff(ctx, world);
  drawParticles(ctx, world);
  drawTexts(ctx, world);
  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 77, 109, ${(world.flash * 0.55).toFixed(2)})`;
    ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);
  }
  ctx.restore();

  if (world.mode === 'title') drawTitle(ctx, world);
  if (world.mode === 'paused') drawPaused(ctx, world);
  if (world.mode === 'gameover') drawGameOver(ctx, world);
}
