// Sunny Plot — tuning, crops and seasons. One job: every number the game balances on.
export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const DAYS_PER_SEASON = 7;
export const FESTIVAL_DAY = 14;
export const FESTIVAL_GOAL_COINS = 100;
export const START_COINS = 20;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fce6e', sky: ['#bfe8ff', '#dff5d8'] },
  { id: 'summer', name: 'Summer', color: '#f2c94c', sky: ['#aee3ff', '#fff3c4'] },
  { id: 'autumn', name: 'Autumn', color: '#e8913a', sky: ['#ffd9a0', '#ffe9c9'] },
  { id: 'winter', name: 'Winter', color: '#9fc3e8', sky: ['#cfdff2', '#eef4fb'] },
];

// stage: 0 seed, 1 sprout, 2 growing, 3 budding, 4 mature (harvestable)
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 1, seedCost: 2, sellPrice: 5,
    seasons: ['spring'], blurb: 'Quick and cheerful. Ready tomorrow.',
    leaf: '#3f9e4d', fruit: '#e4574f',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 2, seedCost: 4, sellPrice: 12,
    seasons: ['summer'], blurb: 'Tall, sunny, and worth the wait.',
    leaf: '#4c9a3f', fruit: '#f7c948',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 3, seedCost: 6, sellPrice: 20,
    seasons: ['autumn'], blurb: 'Slow, heavy, and proud of it.',
    leaf: '#2f7d32', fruit: '#ef8f2e',
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', days: 2, seedCost: 5, sellPrice: 15,
    seasons: ['winter'], blurb: 'Sweetest when the air turns cold.',
    leaf: '#5b7fa6', fruit: '#7fb3e8',
  },
};

export const CROP_ORDER = ['radish', 'sunflower', 'pumpkin', 'frostberry'];

export const START_SEEDS = { radish: 4, sunflower: 2, pumpkin: 1, frostberry: 0 };

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isBoosted(crop, day) {
  return crop.seasons.includes(seasonOf(day).id);
}

export function sellPriceOf(crop, day) {
  return isBoosted(crop, day) ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}
