// Sunny Plot — the loop and the verbs. One job: run the game, apply tools, end days.
import { CROPS, FESTIVAL_DAY, FESTIVAL_GOAL_COINS } from './config.js';
import { newWorld, plotAt, plantSeed, waterPlot, harvestPlot, buySeed, sellAll, endDay, toast, isMature } from './world.js';
import { draw, VIEW, plotRect } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

export const world = newWorld();

function burst(world, x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 20 + Math.random() * 50;
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      r: 2 + Math.random() * 3, color,
      t: 0, life: 0.6 + Math.random() * 0.4,
    });
  }
}

function playSound(world, name) {
  if (world.muted) return;
  try { sfx[name](); } catch { /* audio is best-effort */ }
}

const actions = {
  useTool(col, row) {
    const plot = plotAt(world, col, row);
    if (!plot) return;
    const rc = plotRect(col, row);
    const cx = rc.x + rc.w / 2;
    const cy = rc.y + rc.h / 2;
    if (world.tool === 'seeds') {
      const err = plantSeed(world, plot);
      if (err) { toast(world, err); playSound(world, 'error'); return; }
      burst(world, cx, rc.y + rc.h - 16, '#8fce6e', 8);
      playSound(world, 'plant');
    } else if (world.tool === 'water') {
      const err = waterPlot(world, plot);
      if (err) { toast(world, err); playSound(world, 'error'); return; }
      burst(world, cx, rc.y + 30, '#6db7e8', 12);
      playSound(world, 'water');
    } else {
      const res = harvestPlot(world, plot);
      if (res === 'cleared') { toast(world, 'Cleared the wilted plant.'); playSound(world, 'plant'); return; }
      if (res.startsWith('harvested:')) {
        burst(world, cx, rc.y + 30, '#ffd94d', 14);
        playSound(world, 'harvest');
        toast(world, `Harvested a ${res.slice(10)}! Sell it from the basket.`);
      } else { toast(world, res); playSound(world, 'error'); }
    }
  },
  buySeed() {
    const err = buySeed(world, world.crop);
    if (err) { toast(world, err); playSound(world, 'error'); return; }
    playSound(world, 'coin');
    toast(world, `Bought ${CROPS[world.crop].name} seeds.`);
  },
  sellAll() {
    const res = sellAll(world);
    if (res.startsWith('sold:')) {
      const [, count, total] = res.split(':');
      playSound(world, 'coin');
      toast(world, `Sold ${count} harvest for ${total} coins!`);
    } else { toast(world, res); playSound(world, 'error'); }
  },
  endDay() {
    if (world.festival) world.festival = null;
    const report = endDay(world);
    playSound(world, 'day');
    if (world.day - 1 === FESTIVAL_DAY && !world.festival) {
      world.festival = { won: world.coins >= FESTIVAL_GOAL_COINS, coins: world.coins };
      playSound(world, world.festival.won ? 'win' : 'day');
    }
    setTimeout(() => { world.dayReport = null; }, 3200);
  },
};

export function start() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;
  attachInput(canvas, world, actions);
  // Screenshot scenes (?shot=...) preset the garden, then render.
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) applyShot(world, shot);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const p of world.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
    world.particles = world.particles.filter((p) => p.t < p.life);
    for (const t of world.toasts) t.t += dt;
    world.toasts = world.toasts.filter((t) => t.t < 2.4);
    draw(ctx, world, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { world, actions };
}

// Exposed for the screenshot scenes and for play-testing.
window.__sunnyPlot = { world, actions, start };
