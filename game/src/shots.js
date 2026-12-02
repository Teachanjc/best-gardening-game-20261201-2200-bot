import { createGarden, pushLog } from './garden.js';

function setBed(state, index, crop, stage, moisture) {
  const bed = state.beds[index];
  bed.crop = crop;
  bed.stage = stage;
  bed.moisture = moisture;
  bed.wateredToday = moisture > 0;
  bed.justPlanted = false;
}

export function applyShot(state, name) {
  if (name === 'planting') {
    state.day = 2;
    state.coins = 34;
    state.water = 6;
    state.tool = 'seed';
    state.selectedCrop = 0;
    state.seeds = [4, 3, 2, 2, 1];
    setBed(state, 0, 0, 1, 1);
    setBed(state, 1, 0, 1, 2);
    setBed(state, 2, 1, 0, 0);
    setBed(state, 3, 0, 0, 0);
    setBed(state, 4, 1, 1, 1);
    setBed(state, 5, 0, 1, 2);
    state.log = ['Day 2 of 28 — Spring begins.', 'Sprouts are up. Keep the soil wet.', 'Plant seeds, keep them watered, harvest in season.'];
    return true;
  }
  if (name === 'harvest') {
    state.day = 15;
    state.coins = 120;
    state.water = 4;
    state.tool = 'can';
    state.selectedCrop = 2;
    state.seeds = [2, 3, 1, 2, 1];
    state.basket = [3, 4, 2, 1, 1];
    state.harvested = 18;
    state.earned = 96;
    setBed(state, 0, 2, 4, 1);
    setBed(state, 1, 1, 4, 0);
    setBed(state, 2, 2, 4, 1);
    setBed(state, 3, 1, 3, 2);
    setBed(state, 4, 2, 4, 0);
    setBed(state, 5, 0, 4, 1);
    setBed(state, 6, 1, 4, 1);
    setBed(state, 7, 2, 3, 2);
    setBed(state, 8, 0, 2, 1);
    setBed(state, 9, 4, 2, 0);
    state.log = ['Day 15 of 28 — Autumn begins.', 'Pumpkins are ready. Harvest before the frost.', 'Sell in season for a bonus.'];
    return true;
  }
  if (name === 'seasons') {
    state.day = 23;
    state.coins = 150;
    state.water = 5;
    state.tool = 'can';
    state.selectedCrop = 3;
    state.seeds = [1, 2, 0, 3, 1];
    state.basket = [0, 1, 1, 2, 0];
    state.harvested = 26;
    state.earned = 148;
    setBed(state, 0, 3, 4, 1);
    setBed(state, 1, 3, 3, 2);
    setBed(state, 2, 3, 4, 0);
    setBed(state, 3, 4, 3, 1);
    setBed(state, 4, 3, 2, 2);
    setBed(state, 5, 3, 4, 1);
    setBed(state, 6, 4, 4, 0);
    setBed(state, 8, 3, 3, 1);
    state.log = ['Day 23 of 28 — Winter begins.', 'Frost cabbages sweeten in the cold.', 'Five days left in the garden year.'];
    return true;
  }
  state.day = 8;
  state.coins = 86;
  state.water = 4;
  state.tool = 'can';
  state.selectedCrop = 1;
  state.seeds = [2, 3, 1, 2, 1];
  state.basket = [1, 2, 0, 1, 0];
  state.harvested = 9;
  state.earned = 54;
  setBed(state, 0, 0, 2, 2);
  setBed(state, 1, 1, 3, 1);
  setBed(state, 2, 1, 4, 0);
  setBed(state, 3, 0, 1, 2);
  setBed(state, 4, 2, 2, 1);
  setBed(state, 5, 1, 2, 2);
  setBed(state, 6, 0, 3, 1);
  setBed(state, 7, 4, 1, 0);
  setBed(state, 8, 1, 3, 1);
  setBed(state, 9, 2, 1, 2);
  setBed(state, 10, 0, 4, 1);
  state.log = ['Day 8 of 28 — Summer begins.', 'Tomatoes love the long summer days.', 'Water every morning, harvest in season.'];
  pushLog(state, 'Welcome back to Bramblewick Garden!');
  return true;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot') || '';
}

export function buildShotState(seed) {
  const state = createGarden(seed);
  const name = shotFromUrl();
  if (name) applyShot(state, name);
  return state;
}
