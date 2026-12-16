// THE PAPER ZOO — deterministic paper confetti, ring flourishes, and score labels.
import { mulberry32 } from './rng.js';
import { paperCrane } from './paint-paper.js';

const PAPER_COLORS = ['#ffc83d', '#fff3d6', '#ed8c66', '#83b6a0', '#e692ac'];

export function createEffects(seed = 7) {
  return {
    random: mulberry32(seed),
    particles: [],
    floaters: [],
    rewards: [],
    crosses: [],
    flourishes: [],
    shake: 0,
    serial: 0,
  };
}

export function celebrateFind(effects, difference, points, combo = 1) {
  const random = effects.random;
  effects.serial += 1;
  for (let i = 0; i < 22; i += 1) {
    const angle = random() * Math.PI * 2;
    const speed = 30 + random() * 105;
    effects.particles.push({
      x: difference.x,
      y: difference.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.85 + random() * 0.35,
      maxLife: 1.2,
      rotation: random() * Math.PI,
      spin: (random() - 0.5) * 8,
      color: PAPER_COLORS[i % PAPER_COLORS.length],
      size: 3 + random() * 4,
    });
  }
  effects.floaters.push({
    x: difference.x,
    y: difference.y - (difference.golden ? 85 : 22),
    text: `+${points}`,
    combo,
    life: 1.3,
  });
  if (difference.golden) showCraneReward(effects, difference);
  effects.flourishes.push({
    x: difference.x,
    y: difference.y,
    age: 0,
    life: 0.55,
  });
}

export function showCraneReward(effects, difference) {
  effects.rewards.push({ x: difference.x, y: difference.y, life: 1.6 });
}

export function showWrong(effects, x, y) {
  effects.crosses.push({ x, y, life: 0.8 });
  effects.shake = 0.24;
}

export function updateEffects(effects, dt) {
  effects.shake = Math.max(0, effects.shake - dt);
  for (const p of effects.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 145 * dt;
    p.rotation += p.spin * dt;
  }
  for (const f of effects.floaters) {
    f.life -= dt;
    f.y -= dt * 29;
  }
  for (const c of effects.crosses) c.life -= dt;
  for (const reward of effects.rewards) reward.life -= dt;
  for (const f of effects.flourishes) {
    f.age += dt;
    f.life -= dt;
  }
  effects.particles = effects.particles.filter(p => p.life > 0);
  effects.floaters = effects.floaters.filter(f => f.life > 0);
  effects.crosses = effects.crosses.filter(c => c.life > 0);
  effects.rewards = effects.rewards.filter(reward => reward.life > 0);
  effects.flourishes = effects.flourishes.filter(f => f.life > 0);
}

export function renderEffects(ctx, effects, panel) {
  ctx.save();
  ctx.translate(panel.x, panel.y);
  ctx.scale(panel.w / 576, panel.h / 500);
  ctx.beginPath();
  ctx.rect(0, 0, 576, 500);
  ctx.clip();
  for (const f of effects.flourishes) {
    ctx.globalAlpha = Math.max(0, f.life / 0.55);
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 28 + f.age * 75, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of effects.particles) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = '#142e30';
    ctx.fillRect(1, 2, p.size, p.size * 0.6);
    ctx.fillStyle = p.color;
    ctx.fillRect(0, 0, p.size, p.size * 0.6);
    ctx.restore();
  }
  for (const c of effects.crosses) {
    const age = Math.max(0, Math.min(1, 1 - c.life / 0.8));
    ctx.globalAlpha = Math.min(1, c.life / 0.4);
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 10;
    drawCross(ctx, c.x, c.y);
    ctx.strokeStyle = '#e8443a';
    ctx.lineWidth = 7;
    drawCross(ctx, c.x, c.y);
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText('−5s', c.x, c.y - 36 - age * 40);
    ctx.fillStyle = '#E8443A';
    ctx.fillText('−5s', c.x, c.y - 36 - age * 40);
  }
  for (const reward of effects.rewards) {
    const age = Math.max(0, Math.min(1, 1 - reward.life / 1.6));
    const y = reward.y - 42 - age * 24;
    ctx.globalAlpha = Math.min(1, reward.life / 0.4);
    paperCrane(ctx, reward.x - 45, y, 0.36, '#FFD23F');
    ctx.font = '900 36px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3A2A12';
    ctx.strokeText('+5s', reward.x + 14, y);
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('+5s', reward.x + 14, y);
  }
  for (const f of effects.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 3);
    ctx.font = '900 28px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#17383b';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = '#ffda68';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

function drawCross(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 20);
  ctx.lineTo(x + 20, y + 20);
  ctx.moveTo(x + 20, y - 20);
  ctx.lineTo(x - 20, y + 20);
  ctx.stroke();
}
