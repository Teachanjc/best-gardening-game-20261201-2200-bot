import { CROPS, STAGE_NAMES, drawCrop, drawCropIcon, seasonBonus } from './plants.js';
import { SEASONS, seasonOf, seasonName, MAX_WATER, TOTAL_DAYS, basketCount, basketValue, ripeCount } from './garden.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const BED_X = 40;
export const BED_Y = 100;
export const BED_W = 168;
export const BED_H = 120;
export const BED_GAP_X = 12;
export const BED_GAP_Y = 12;
export const PANEL_X = 776;
export const PANEL_W = 464;
export const POND = { x: 40, y: 540, w: 240, h: 96 };
export const GARDENER = { x: 320, y: 500, w: 120, h: 140 };
export const END_DAY_BTN = { x: 1072, y: 12, w: 168, h: 40 };
export const SELL_BTN = { x: 1112, y: 376, w: 118, h: 40 };
export const SHOP_Y = 124;
export const SHOP_ROW_H = 48;
export const CAL_Y = 456;

export function bedRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: BED_X + col * (BED_W + BED_GAP_X),
    y: BED_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function shopRowRect(crop) {
  return { x: PANEL_X + 10, y: SHOP_Y + crop * SHOP_ROW_H, w: PANEL_W - 20, h: 44 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyFor(ctx, season, t) {
  const s = SEASONS[season];
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, s.sky[0]);
  g.addColorStop(1, s.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season === 3 ? '#fff6d8' : '#fff3b0';
  ctx.beginPath();
  ctx.arc(1150, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cx = ((t / 90) % 1400) - 60;
  for (const [ox, oy, ow] of [[0, 66, 90], [180, 46, 70], [420, 80, 100]]) {
    const x = ((cx + ox) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(x, oy, ow / 2, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 22, oy - 8, ow / 3, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hills(ctx, season) {
  const s = SEASONS[season];
  ctx.fillStyle = s.ground;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 520, 640, 600);
  ctx.quadraticCurveTo(960, 660, 1280, 580);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 520, 640, 600);
  ctx.quadraticCurveTo(960, 660, 1280, 580);
  ctx.lineTo(1280, 596);
  ctx.quadraticCurveTo(960, 676, 640, 616);
  ctx.quadraticCurveTo(320, 536, 0, 656);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(1280, 560);
  ctx.stroke();
  ctx.fillStyle = '#a97e50';
  for (let x = 30; x < 1280; x += 90) {
    ctx.fillRect(x, 540, 8, 40);
  }
  ctx.strokeStyle = '#a97e50';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 548);
  ctx.lineTo(1280, 548);
  ctx.stroke();
}

function drawBed(ctx, state, index, hover, t) {
  const r = bedRect(index);
  const bed = state.beds[index];
  const wet = bed.moisture > 0;
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,20,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = wet ? '#5d4126' : '#7a5230';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = wet ? '#6e4f30' : '#8a613a';
  roundRect(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 10);
  ctx.fill();
  ctx.strokeStyle = wet ? 'rgba(120,90,60,0.7)' : 'rgba(90,60,35,0.8)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + 14 + (i * (r.h - 28)) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, y);
    ctx.lineTo(r.x + r.w - 14, y);
    ctx.stroke();
  }
  if (bed.crop < 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 5);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillText('click to plant', r.x + r.w / 2, r.y + r.h / 2 + 22);
  } else {
    drawCrop(ctx, bed.crop, bed.stage, r.x + r.w / 2, r.y + r.h - 18, 46, t);
    if (wet) {
      ctx.fillStyle = '#5aa8e0';
      for (const [dx, dy] of [[-52, 14], [52, 20], [-30, 26], [34, 10]]) {
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 12 + dy * 0.3, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const crop = CROPS[bed.crop];
    ctx.fillStyle = 'rgba(20,30,15,0.72)';
    roundRect(ctx, r.x + 8, r.y + 8, 118, 20, 9);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.short, r.x + 14, r.y + 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = bed.stage >= 4 ? '#ffd94d' : '#cfe8c0';
    ctx.fillText(STAGE_NAMES[bed.stage], r.x + r.w - 14, r.y + 22);
    if (bed.stage >= 4) {
      ctx.fillStyle = 'rgba(20,30,15,0.78)';
      roundRect(ctx, r.x + 8, r.y + r.h - 26, r.w - 16, 19, 9);
      ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY — click to harvest', r.x + r.w / 2, r.y + r.h - 12);
    }
  }
  if (hover === index) {
    ctx.strokeStyle = state.tool === 'can' ? '#5aa8e0' : '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 16);
    ctx.stroke();
  }
}

function drawPond(ctx, t) {
  const p = POND;
  ctx.save();
  ctx.fillStyle = '#3f7d4e';
  roundRect(ctx, p.x - 6, p.y - 6, p.w + 12, p.h + 12, 20);
  ctx.fill();
  const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  g.addColorStop(0, '#7cc4e8');
  g.addColorStop(1, '#3d8fc4');
  ctx.fillStyle = g;
  roundRect(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = p.y + 22 + i * 26;
    const x = p.x + 30 + ((t / 40 + i * 60) % 180);
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c6b8f';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POND — click to refill the can', p.x + p.w / 2, p.y + p.h - 10);
  ctx.restore();
}

function drawCan(ctx, x, y, scale, tilt, drops) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4d8fd1';
  roundRect(ctx, -16, -14, 34, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#3a76b5';
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(38, -16);
  ctx.lineTo(40, -10);
  ctx.lineTo(20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6399';
  ctx.beginPath();
  ctx.arc(40, -13, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6399';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 0, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(-2, -16, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (drops) {
    ctx.fillStyle = '#6db7ec';
    for (let i = 0; i < 5; i++) {
      const dy = ((drops + i * 14) % 46);
      ctx.beginPath();
      ctx.ellipse(x + 34 + i * 4, y + 8 + dy, 2.6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGardener(ctx, state, t) {
  const g = GARDENER;
  const bob = Math.sin(t / 600) * 2;
  const cx = g.x + g.w / 2;
  const feetY = g.y + g.h;
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, feetY + 2, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12, feetY - 52);
  ctx.lineTo(cx - 16, feetY - 6);
  ctx.moveTo(cx + 12, feetY - 52);
  ctx.lineTo(cx + 16, feetY - 6);
  ctx.stroke();
  ctx.fillStyle = '#4d7a3a';
  roundRect(ctx, cx - 26, feetY - 96 + bob, 52, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  roundRect(ctx, cx - 26, feetY - 96 + bob, 52, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#f2c99b';
  ctx.beginPath();
  ctx.arc(cx, feetY - 112 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.ellipse(cx, feetY - 122 + bob, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, feetY - 128 + bob, 17, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(cx - 6, feetY - 114 + bob, 2, 0, Math.PI * 2);
  ctx.arc(cx + 6, feetY - 114 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c96a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, feetY - 106 + bob, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.strokeStyle = '#4d7a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx + 18, feetY - 88 + bob);
  ctx.quadraticCurveTo(cx + 44, feetY - 78 + bob, cx + 52, feetY - 62 + bob);
  ctx.stroke();
  const watering = state.lastAction === 'water';
  drawCan(ctx, cx + 56, feetY - 60 + bob, 1.05, watering ? 0.5 : 0.12, watering ? (t % 46) : 0);
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(24,44,24,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Bramblewick Garden', 24, 40);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8c0';
  ctx.fillText('a 28-day garden year', 268, 40);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 520, 12, 132, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('Day ' + state.day + ' / ' + TOTAL_DAYS, 586, 38);
  const season = seasonOf(state.day);
  ctx.fillStyle = SEASONS[season].color;
  roundRect(ctx, 664, 12, 132, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#2c2a18';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(seasonName(state.day), 730, 38);
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, 808, 12, 120, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#6b4a00';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(state.coins + ' coins', 868, 38);
  ctx.fillStyle = '#dceefb';
  roundRect(ctx, 940, 12, 116, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#1d4e6b';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText('Can ' + state.water + '/' + MAX_WATER, 998, 38);
  ctx.fillStyle = '#5aa8e0';
  const wfrac = state.water / MAX_WATER;
  roundRect(ctx, 946, 44, 104 * wfrac, 4, 2);
  ctx.fill();
  const b = END_DAY_BTN;
  ctx.fillStyle = '#ffb347';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#4a2c00';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(state.over ? 'Year Over' : 'End Day  (Space)', b.x + b.w / 2, b.y + 26);
}

function drawShop(ctx, state, hover) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, PANEL_X, 96, PANEL_W, 548, 16);
  ctx.fill();
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seed Shop & Harvest', PANEL_X + 14, 120);
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = '#6b7a5e';
  ctx.fillText('click a row to buy 1 seed', PANEL_X + 240, 120);
  for (let i = 0; i < 5; i++) {
    const crop = CROPS[i];
    const r = shopRowRect(i);
    const picked = state.selectedCrop === i && state.tool === 'seed';
    ctx.fillStyle = picked ? '#fff3d6' : (hover === 'shop' + i ? '#f2f7e9' : '#f7f9f2');
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = picked ? '#e8a34c' : '#dfe6d2';
    ctx.lineWidth = picked ? 2.5 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    drawCropIcon(ctx, i, r.x + 24, r.y + 22, 30);
    ctx.fillStyle = '#243020';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const bonus = seasonBonus(crop, seasonOf(state.day));
    ctx.fillText((i + 1) + '  ' + crop.name + (bonus > 1 ? '  ★' : ''), r.x + 48, r.y + 18);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#6b7a5e';
    ctx.fillText(crop.blurb, r.x + 48, r.y + 35);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6b4a00';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('seed ' + crop.seedCost + 'c · ' + crop.growDays + ' days', r.x + r.w - 96, r.y + 18);
    ctx.fillStyle = '#2c4a22';
    ctx.fillText('have ' + state.seeds[i] + ' · sell ' + crop.sellPrice + 'c', r.x + r.w - 96, r.y + 35);
    ctx.fillStyle = '#7a5fd0';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('harvest ' + state.basket[i], r.x + r.w - 8, r.y + 26);
  }
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Basket: ' + basketCount(state) + ' crops  ·  worth ' + basketValue(state) + ' coins', PANEL_X + 14, 396);
  const s = SELL_BTN;
  ctx.fillStyle = basketCount(state) > 0 ? '#58b368' : '#b9c4ae';
  roundRect(ctx, s.x, s.y, s.w, s.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell  (S)', s.x + s.w / 2, s.y + 26);
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season Calendar — 28 days', PANEL_X + 14, 448);
  const cellW = 60;
  const cellH = 26;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = PANEL_X + 10 + col * (cellW + 4);
    const y = CAL_Y + row * (cellH + 4);
    const sIdx = seasonOf(d);
    ctx.fillStyle = SEASONS[sIdx].color;
    ctx.globalAlpha = d === state.day ? 1 : 0.55;
    roundRect(ctx, x, y, cellW, cellH, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day) {
      ctx.strokeStyle = '#243020';
      ctx.lineWidth = 2.5;
      roundRect(ctx, x, y, cellW, cellH, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#243020';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, y + 18);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#243020';
  ctx.font = '600 13px system-ui, sans-serif';
  const lines = state.log.slice(-3);
  lines.forEach((line, i) => {
    ctx.fillText('› ' + line, PANEL_X + 14, 598 + i * 18);
  });
}

function drawHints(ctx, state) {
  ctx.fillStyle = 'rgba(24,44,24,0.88)';
  ctx.fillRect(0, 652, VIEW_W, 68);
  ctx.fillStyle = '#e8f2df';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const tool = state.tool === 'seed' ? 'Seeds (' + CROPS[state.selectedCrop].name + ')' : state.tool === 'can' ? 'Watering can' : 'Shovel';
  ctx.fillText('Tool: ' + tool + '    ·    1–5 seeds   W can   X shovel   R refill at pond   Space end day   S sell', 24, 680);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Ripe crops: ' + ripeCount(state) + ' ready  ·  Harvested this year: ' + state.harvested + '  ·  Earned: ' + state.earned + ' coins', 24, 704);
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,18,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fffdf4';
  roundRect(ctx, 340, 180, 600, 330, 20);
  ctx.fill();
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 180, 600, 330, 20);
  ctx.stroke();
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Garden Year Ends', 640, 240);
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = '#4a5a40';
  ctx.fillText('28 days, four seasons, one patient gardener.', 640, 272);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = '#6b4a00';
  ctx.fillText('Coins: ' + state.coins + '    ·    Crops harvested: ' + state.harvested, 640, 330);
  ctx.fillStyle = '#2c4a22';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('Final score: ' + (state.coins + state.earned), 640, 380);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#6b7a5e';
  ctx.fillText('Press Enter to plant a new year.', 640, 440);
}

export function drawScene(ctx, state, ui, t) {
  const season = seasonOf(state.day);
  skyFor(ctx, season, t);
  hills(ctx, season);
  if (season === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.quadraticCurveTo(320, 520, 640, 600);
    ctx.quadraticCurveTo(960, 660, 1280, 580);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) drawBed(ctx, state, i, ui.hoverBed, t);
  drawPond(ctx, t);
  drawGardener(ctx, state, t);
  drawShop(ctx, state, ui.hoverShop);
  drawHud(ctx, state);
  drawHints(ctx, state);
  if (ui.toast) {
    ctx.fillStyle = 'rgba(20,30,15,0.85)';
    const w = ctx.measureText(ui.toast).width + 36;
    roundRect(ctx, (VIEW_W - w) / 2, 76, w, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ui.toast, VIEW_W / 2, 98);
  }
  if (state.over) drawEndOverlay(ctx, state);
}
