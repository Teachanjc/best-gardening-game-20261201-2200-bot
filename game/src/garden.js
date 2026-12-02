import { CROPS, seasonBonus } from './plants.js';

export const SEASONS = [
  { name: 'Spring', color: '#8fce7d', sky: ['#bfe8ff', '#dff3d8'], ground: '#79b264' },
  { name: 'Summer', color: '#f2c14e', sky: ['#8fd0ff', '#ffe9a8'], ground: '#6fae4e' },
  { name: 'Autumn', color: '#e08a3c', sky: ['#ffd9a0', '#f7c489'], ground: '#a08a4e' },
  { name: 'Winter', color: '#9fc4e8', sky: ['#dfe9f5', '#f4f7fb'], ground: '#cfd8d3' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const MAX_WATER = 6;

export function seasonOf(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonName(day) {
  return SEASONS[seasonOf(day)].name;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyBed() {
  return { crop: -1, stage: 0, moisture: 0, wateredToday: false, justPlanted: false };
}

export function createGarden(seed) {
  const beds = [];
  for (let i = 0; i < 12; i++) beds.push(emptyBed());
  return {
    seed,
    day: 1,
    coins: 40,
    water: MAX_WATER,
    tool: 'seed',
    selectedCrop: 0,
    seeds: [3, 3, 2, 2, 1],
    basket: [0, 0, 0, 0, 0],
    beds,
    log: ['Welcome to Bramblewick Garden!', 'Plant seeds, keep them watered, harvest in season.'],
    earned: 0,
    harvested: 0,
    over: false,
    rained: false,
    lastAction: '',
  };
}

export function bedAt(state, index) {
  return state.beds[index];
}

export function plantSeed(state, index) {
  const bed = state.beds[index];
  if (state.over) return 'The season is over.';
  if (bed.crop >= 0) return 'That bed is already planted.';
  const crop = state.selectedCrop;
  if (state.seeds[crop] <= 0) return 'No seeds left. Buy more from the shop.';
  state.seeds[crop]--;
  bed.crop = crop;
  bed.stage = 0;
  bed.moisture = 0;
  bed.wateredToday = false;
  bed.justPlanted = true;
  state.lastAction = 'plant';
  pushLog(state, 'Planted ' + CROPS[crop].name + ' in bed ' + (index + 1) + '.');
  return '';
}

export function waterBed(state, index) {
  const bed = state.beds[index];
  if (state.over) return 'The season is over.';
  if (bed.crop < 0) return 'Nothing to water there.';
  if (state.water <= 0) return 'The can is empty. Refill at the pond.';
  if (bed.moisture >= 2) return 'That soil is soaked already.';
  state.water--;
  bed.moisture = 2;
  bed.wateredToday = true;
  state.lastAction = 'water';
  pushLog(state, 'Watered bed ' + (index + 1) + '.');
  return '';
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (state.over) return 'The season is over.';
  if (bed.crop < 0) return 'Nothing grows there.';
  if (bed.stage < 4) return 'Not ripe yet. ' + CROPS[bed.crop].name + ' needs more days.';
  const crop = bed.crop;
  state.basket[crop]++;
  state.harvested++;
  state.beds[index] = emptyBed();
  state.lastAction = 'harvest';
  pushLog(state, 'Harvested ' + CROPS[crop].name + ' into the basket.');
  return '';
}

export function clearBed(state, index) {
  const bed = state.beds[index];
  if (state.over) return 'The season is over.';
  if (bed.crop < 0) return 'That bed is already empty.';
  state.beds[index] = emptyBed();
  state.lastAction = 'shovel';
  pushLog(state, 'Cleared bed ' + (index + 1) + '.');
  return '';
}

export function buySeed(state, crop) {
  if (state.over) return 'The season is over.';
  const cost = CROPS[crop].seedCost;
  if (state.coins < cost) return 'Not enough coins for ' + CROPS[crop].name + ' seeds.';
  state.coins -= cost;
  state.seeds[crop]++;
  state.lastAction = 'buy';
  pushLog(state, 'Bought a ' + CROPS[crop].name + ' seed for ' + cost + ' coins.');
  return '';
}

export function sellBasket(state) {
  if (state.over) return 'The season is over.';
  const season = seasonOf(state.day);
  let total = 0;
  let count = 0;
  for (let i = 0; i < 5; i++) {
    if (state.basket[i] <= 0) continue;
    const bonus = seasonBonus(CROPS[i], season);
    const value = Math.round(state.basket[i] * CROPS[i].sellPrice * bonus);
    total += value;
    count += state.basket[i];
    state.basket[i] = 0;
  }
  if (count === 0) return 'The basket is empty.';
  state.coins += total;
  state.earned += total;
  state.lastAction = 'sell';
  pushLog(state, 'Sold ' + count + ' crops for ' + total + ' coins.');
  return '';
}

export function refillCan(state) {
  if (state.water >= MAX_WATER) return 'The can is already full.';
  state.water = MAX_WATER;
  state.lastAction = 'refill';
  pushLog(state, 'Refilled the watering can at the pond.');
  return '';
}

export function basketCount(state) {
  return state.basket.reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  const season = seasonOf(state.day);
  let total = 0;
  for (let i = 0; i < 5; i++) total += Math.round(state.basket[i] * CROPS[i].sellPrice * seasonBonus(CROPS[i], season));
  return total;
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
}

export function endDay(state) {
  if (state.over) return;
  const rng = mulberry32(state.seed * 1000 + state.day);
  const rain = rng() < 0.22;
  state.rained = rain;
  for (const bed of state.beds) {
    if (bed.crop < 0) continue;
    if (bed.moisture > 0 || rain) {
      if (bed.stage < 4) bed.stage++;
    }
    if (rain) bed.moisture = 2;
    else if (bed.moisture > 0) bed.moisture--;
    bed.wateredToday = false;
    bed.justPlanted = false;
  }
  if (rain) pushLog(state, 'Rain fell overnight. The soil is wet.');
  state.day++;
  state.lastAction = '';
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    state.over = true;
    const bonus = basketValue(state);
    state.coins += bonus;
    state.earned += bonus;
    for (let i = 0; i < 5; i++) state.basket[i] = 0;
    pushLog(state, 'The year is over. Final harvest sold for ' + bonus + ' coins.');
  } else {
    pushLog(state, 'Day ' + state.day + ' of ' + TOTAL_DAYS + ' — ' + seasonName(state.day) + ' begins.');
  }
}

export function finalScore(state) {
  return state.coins + state.earned;
}

export function ripeCount(state) {
  return state.beds.filter((b) => b.crop >= 0 && b.stage >= 4).length;
}
