// Sunny Plot — screenshot scenes. One job: preset the garden for ?shot=<name>.
// Each scene is a deterministic staged moment, rendered by the game's own code.
import { CROPS } from './config.js';

function setPlot(world, idx, crop, progress, water = 1) {
  const plot = world.plots[idx];
  plot.crop = crop;
  plot.progress = progress;
  plot.water = water;
  plot.dryDays = 0;
  plot.wilted = false;
}

export function applyShot(world, name) {
  if (name === 'start') {
    // Day 1, Spring: fresh tilled beds, seed packets ready, can in hand.
    world.day = 1;
    world.coins = 20;
    world.tool = 'water';
    world.crop = 'radish';
    world.gardener = { col: 1, row: 1 };
    setPlot(world, 0, 'radish', 0, 0);
    setPlot(world, 1, 'radish', 0.5, 1);
    world.seeds = { radish: 4, sunflower: 2, pumpkin: 1, frostberry: 0 };
  } else if (name === 'cover') {
    // Day 10, Summer: beds at every stage, watering in progress, full inventory.
    world.day = 10;
    world.coins = 47;
    world.earned = 32;
    world.tool = 'water';
    world.crop = 'sunflower';
    world.gardener = { col: 2, row: 1 };
    setPlot(world, 0, 'radish', 1, 2); // mature
    setPlot(world, 1, 'sunflower', 0.5, 2); // sprout
    setPlot(world, 2, 'sunflower', 1.2, 2); // growing
    setPlot(world, 3, 'pumpkin', 1.5, 1); // growing
    setPlot(world, 4, 'sunflower', 2, 2); // mature
    setPlot(world, 5, 'radish', 0.5, 1); // sprout
    setPlot(world, 6, 'pumpkin', 2.4, 2); // budding
    setPlot(world, 7, 'frostberry', 1, 1); // growing
    setPlot(world, 8, 'radish', 1, 0); // mature, dry
    setPlot(world, 9, 'sunflower', 1.8, 2); // budding
    setPlot(world, 10, 'pumpkin', 0.8, 1); // sprout
    setPlot(world, 11, 'frostberry', 2, 2); // mature
    world.seeds = { radish: 2, sunflower: 3, pumpkin: 2, frostberry: 1 };
    world.harvest = { radish: 3, sunflower: 1, pumpkin: 0, frostberry: 0 };
    // a few water droplets mid-air by the gardener
    for (let i = 0; i < 8; i++) {
      world.particles.push({
        x: 640 + i * 14, y: 330 + (i % 3) * 12,
        vx: 10, vy: 40, r: 3, color: '#6db7e8', t: 0.15, life: 0.8,
      });
    }
  } else if (name === 'harvest') {
    // Day 17, Autumn: pumpkins ripe, basket full, coins climbing.
    world.day = 17;
    world.coins = 86;
    world.earned = 74;
    world.tool = 'harvest';
    world.crop = 'pumpkin';
    world.gardener = { col: 1, row: 2 };
    setPlot(world, 0, 'pumpkin', 3, 1);
    setPlot(world, 1, 'pumpkin', 3, 2);
    setPlot(world, 2, 'radish', 1, 1);
    setPlot(world, 3, 'sunflower', 2, 0);
    setPlot(world, 4, 'pumpkin', 2.4, 1);
    setPlot(world, 5, 'radish', 1, 2);
    setPlot(world, 6, 'frostberry', 2, 1);
    setPlot(world, 7, 'pumpkin', 3, 1);
    setPlot(world, 8, 'sunflower', 1.2, 1);
    setPlot(world, 9, 'radish', 0.5, 0);
    setPlot(world, 10, 'pumpkin', 1.5, 2);
    setPlot(world, 11, 'frostberry', 1, 2);
    world.seeds = { radish: 1, sunflower: 1, pumpkin: 3, frostberry: 2 };
    world.harvest = { radish: 4, sunflower: 2, pumpkin: 2, frostberry: 1 };
  } else if (name === 'festival') {
    // Day 14: the Harvest Festival, won, beds still full.
    world.day = 14;
    world.coins = 132;
    world.earned = 118;
    world.tool = 'harvest';
    world.crop = 'pumpkin';
    world.gardener = { col: 2, row: 0 };
    setPlot(world, 0, 'pumpkin', 3, 2);
    setPlot(world, 1, 'sunflower', 2, 2);
    setPlot(world, 2, 'frostberry', 2, 1);
    setPlot(world, 3, 'pumpkin', 3, 1);
    setPlot(world, 4, 'radish', 1, 2);
    setPlot(world, 5, 'sunflower', 2, 2);
    setPlot(world, 6, 'pumpkin', 2.4, 1);
    setPlot(world, 7, 'frostberry', 2, 2);
    setPlot(world, 8, 'radish', 1, 1);
    setPlot(world, 9, 'pumpkin', 3, 2);
    setPlot(world, 10, 'sunflower', 1.5, 1);
    setPlot(world, 11, 'frostberry', 2, 1);
    world.seeds = { radish: 3, sunflower: 2, pumpkin: 1, frostberry: 1 };
    world.harvest = { radish: 2, sunflower: 3, pumpkin: 1, frostberry: 2 };
    world.festival = { won: true, coins: 132 };
    for (let i = 0; i < 24; i++) {
      const colors = ['#ffd94d', '#ef8f2e', '#7fb3e8', '#8fce6e', '#e4574f'];
      world.particles.push({
        x: 350 + Math.random() * 580, y: 180 + Math.random() * 120,
        vx: 0, vy: 12, r: 3, color: colors[i % colors.length], t: 0.1, life: 1.2,
      });
    }
  }
  // silence: screenshots should not depend on audio
  world.muted = true;
}
