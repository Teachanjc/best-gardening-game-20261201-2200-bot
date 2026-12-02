import { bedRect, shopRowRect, END_DAY_BTN, SELL_BTN, POND, VIEW_W, VIEW_H } from './draw.js';
import { plantSeed, waterBed, harvestBed, clearBed, buySeed, sellBasket, refillCan, endDay, createGarden } from './garden.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachControls(canvas, state, ui, sfx) {
  const scale = () => {
    const rect = canvas.getBoundingClientRect();
    return { x: VIEW_W / rect.width, y: VIEW_H / rect.height };
  };
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const s = scale();
    return { x: (e.clientX - rect.left) * s.x, y: (e.clientY - rect.top) * s.y };
  };
  const hoverAt = (x, y) => {
    ui.hoverBed = -1;
    ui.hoverShop = -1;
    for (let i = 0; i < 12; i++) {
      if (inside(x, y, bedRect(i))) ui.hoverBed = i;
    }
    for (let i = 0; i < 5; i++) {
      if (inside(x, y, shopRowRect(i))) ui.hoverShop = 'shop' + i;
    }
  };
  const note = (msg) => {
    if (!msg) return;
    ui.toast = msg;
    ui.toastUntil = performance.now() + 2200;
  };
  const clickBed = (index) => {
    const bed = state.beds[index];
    if (bed.crop >= 0 && bed.stage >= 4) {
      note(harvestBed(state, index));
      sfx('harvest');
      return;
    }
    if (state.tool === 'can') {
      note(waterBed(state, index));
      sfx('water');
    } else if (state.tool === 'shovel') {
      note(clearBed(state, index));
      sfx('dig');
    } else {
      note(plantSeed(state, index));
      sfx('plant');
    }
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    hoverAt(p.x, p.y);
    ui.mouse = p;
  });
  canvas.addEventListener('click', (e) => {
    const p = pos(e);
    if (inside(p.x, p.y, END_DAY_BTN)) {
      endDay(state);
      sfx('day');
      return;
    }
    if (inside(p.x, p.y, SELL_BTN)) {
      note(sellBasket(state));
      sfx('sell');
      return;
    }
    if (inside(p.x, p.y, POND)) {
      note(refillCan(state));
      sfx('water');
      return;
    }
    for (let i = 0; i < 5; i++) {
      if (inside(p.x, p.y, shopRowRect(i))) {
        if (state.selectedCrop === i && state.tool === 'seed') note(buySeed(state, i));
        else {
          state.selectedCrop = i;
          state.tool = 'seed';
        }
        sfx('pick');
        return;
      }
    }
    for (let i = 0; i < 12; i++) {
      if (inside(p.x, p.y, bedRect(i))) {
        clickBed(i);
        return;
      }
    }
  });
  window.addEventListener('keydown', (e) => {
    if (state.over) {
      if (e.key === 'Enter') {
        const fresh = createGarden(state.seed);
        Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
        ui.toast = '';
      }
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= 5) {
      state.selectedCrop = n - 1;
      state.tool = 'seed';
      sfx('pick');
    } else if (e.key === 'w' || e.key === 'W') {
      state.tool = 'can';
      sfx('pick');
    } else if (e.key === 'x' || e.key === 'X') {
      state.tool = 'shovel';
      sfx('pick');
    } else if (e.key === 'r' || e.key === 'R') {
      note(refillCan(state));
      sfx('water');
    } else if (e.key === 's' || e.key === 'S') {
      note(sellBasket(state));
      sfx('sell');
    } else if (e.key === ' ') {
      e.preventDefault();
      endDay(state);
      sfx('day');
    }
  });
}
