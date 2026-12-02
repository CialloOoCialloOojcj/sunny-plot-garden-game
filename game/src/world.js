// Sunny Plot — garden state and the rules of growing. One job: what is true about the garden.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, START_COINS, START_SEEDS, isBoosted } from './config.js';

export function newWorld() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    plots.push({ crop: null, progress: 0, water: 0, dryDays: 0, wilted: false, justPlanted: false });
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, sunflower: 0, pumpkin: 0, frostberry: 0 },
    plots,
    tool: 'water', // 'seeds' | 'water' | 'harvest'
    crop: 'radish',
    gardener: { col: 1, row: 1 },
    hover: null,
    particles: [],
    toasts: [],
    dayReport: null,
    festival: null, // { won, coins } once day 14 ends
    muted: false,
    earned: 0,
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const stage = Math.min(4, Math.floor((plot.progress / crop.days) * 4));
  return stage;
}

export function isMature(plot) {
  return plot.crop !== null && stageOf(plot) >= 4;
}

export function plotAt(world, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return world.plots[row * GRID_COLS + col];
}

export function toast(world, text) {
  world.toasts.push({ text, t: 0 });
  if (world.toasts.length > 3) world.toasts.shift();
}

export function plantSeed(world, plot) {
  if (plot.crop) return 'That bed is already planted.';
  if (plot.wilted) return 'Clear the wilted plant first.';
  const crop = CROPS[world.crop];
  if (world.seeds[world.crop] <= 0) return `No ${crop.name} seeds left — buy more in the shop.`;
  world.seeds[world.crop] -= 1;
  plot.crop = world.crop;
  plot.progress = 0;
  plot.water = 0;
  plot.dryDays = 0;
  plot.justPlanted = true;
  return null;
}

export function waterPlot(world, plot) {
  if (!plot.crop) return 'Nothing planted here yet.';
  if (plot.wilted) return 'This plant has wilted.';
  plot.water = 2;
  plot.dryDays = 0;
  return null;
}

export function harvestPlot(world, plot) {
  if (plot.wilted) {
    plot.crop = null;
    plot.wilted = false;
    plot.progress = 0;
    plot.water = 0;
    plot.dryDays = 0;
    return 'cleared';
  }
  if (!plot.crop) return 'Nothing to harvest here.';
  if (!isMature(plot)) return 'Not ripe yet — give it another day or two.';
  world.harvest[plot.crop] += 1;
  const name = CROPS[plot.crop].name;
  plot.crop = null;
  plot.progress = 0;
  plot.water = 0;
  plot.dryDays = 0;
  return `harvested:${name}`;
}

export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds.`;
  world.coins -= crop.seedCost;
  world.seeds[cropId] += 1;
  return null;
}

export function sellAll(world) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = world.harvest[id];
    if (n > 0) {
      const price = CROPS[id].sellPrice * n;
      total += price;
      count += n;
      world.harvest[id] = 0;
    }
  }
  if (count === 0) return 'Nothing in the harvest basket to sell.';
  world.coins += total;
  world.earned += total;
  return `sold:${count}:${total}`;
}

// Advance one day: watered crops grow, dry soil dries out, dry crops wilt.
export function endDay(world) {
  let grew = 0;
  let wilted = 0;
  let matured = 0;
  for (const plot of world.plots) {
    if (!plot.crop || plot.wilted) continue;
    const wasMature = isMature(plot);
    if (plot.water > 0) {
      const boost = isBoosted(CROPS[plot.crop], world.day) ? 2 : 1;
      plot.progress += boost;
      plot.water -= 1;
      plot.dryDays = 0;
      grew += 1;
      if (!wasMature && isMature(plot)) matured += 1;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.wilted = true;
        wilted += 1;
      }
    }
    plot.justPlanted = false;
  }
  world.day += 1;
  const parts = [];
  if (grew > 0) parts.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (matured > 0) parts.push(`${matured} ripened`);
  if (wilted > 0) parts.push(`${wilted} wilted from thirst`);
  if (parts.length === 0) parts.push('a quiet night in the garden');
  world.dayReport = { day: world.day, text: parts.join(' · ') };
  return world.dayReport;
}
