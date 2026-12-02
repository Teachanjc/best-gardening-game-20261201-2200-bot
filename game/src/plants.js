export const CROPS = [
  { name: 'Spring Pea', short: 'Pea', seedCost: 2, sellPrice: 6, growDays: 3, season: 0, leaf: '#4d9e4d', fruit: '#7dc383', flower: '#f2f7e9', blurb: 'Quick and kind in spring' },
  { name: 'Sun Tomato', short: 'Tomato', seedCost: 3, sellPrice: 10, growDays: 4, season: 1, leaf: '#3f8f46', fruit: '#e2483a', flower: '#ffd94d', blurb: 'Loves long summer days' },
  { name: 'Golden Pumpkin', short: 'Pumpkin', seedCost: 5, sellPrice: 18, growDays: 6, season: 2, leaf: '#2f7d33', fruit: '#ef8f2e', flower: '#ffcf4d', blurb: 'Slow, heavy, autumn gold' },
  { name: 'Frost Cabbage', short: 'Cabbage', seedCost: 4, sellPrice: 14, growDays: 5, season: 3, leaf: '#5d8f6a', fruit: '#b9d9a8', flower: '#eef6ee', blurb: 'Sweetens after first frost' },
  { name: 'Moonberry', short: 'Moonberry', seedCost: 8, sellPrice: 26, growDays: 7, season: -1, leaf: '#5b6fb0', fruit: '#7a5fd0', flower: '#cdbcf5', blurb: 'Rare, patient, any season' },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Blooming', 'Ready'];

export function stageOf(bed) {
  return bed.crop < 0 ? -1 : bed.stage;
}

export function seasonBonus(crop, season) {
  if (crop.season < 0) return 1;
  return crop.season === season ? 1.5 : 1;
}

export function drawCropIcon(ctx, cropIndex, x, y, size) {
  const crop = CROPS[cropIndex];
  const r = size / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(-r * 0.45, r * 0.25, r * 0.5, r * 0.28, -0.6, 0, Math.PI * 2);
  ctx.ellipse(r * 0.45, r * 0.25, r * 0.5, r * 0.28, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(2, size * 0.07);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.4);
  ctx.quadraticCurveTo(0, -r * 0.2, 0, -r * 0.55);
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.28, r * 0.34, 0, Math.PI * 2);
  ctx.arc(r * 0.32, -r * 0.32, r * 0.3, 0, Math.PI * 2);
  ctx.arc(0, -r * 0.55, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(-r * 0.42, -r * 0.38, r * 0.09, 0, Math.PI * 2);
  ctx.arc(-r * 0.08, -r * 0.65, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCrop(ctx, cropIndex, stage, cx, baseY, size, t) {
  const crop = CROPS[cropIndex];
  const sway = Math.sin(t / 700 + cx / 90) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#8a6b45';
    ctx.beginPath();
    ctx.ellipse(-size * 0.16, -size * 0.06, size * 0.09, size * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(size * 0.14, -size * 0.05, size * 0.09, size * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -size * 0.1, size * 0.08, size * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const h = size * (0.35 + stage * 0.22);
  ctx.strokeStyle = crop.leaf;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2.5, size * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.08, -h * 0.6, 0, -h);
  ctx.stroke();
  const leaf = (dx, dy, ang, len) => {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(dx, dy, len, len * 0.45, ang, 0, Math.PI * 2);
    ctx.fill();
  };
  if (stage === 1) {
    leaf(-size * 0.16, -h * 0.55, -0.7, size * 0.2);
    leaf(size * 0.16, -h * 0.6, 0.7, size * 0.2);
  } else if (stage === 2) {
    leaf(-size * 0.22, -h * 0.45, -0.7, size * 0.26);
    leaf(size * 0.22, -h * 0.55, 0.7, size * 0.26);
    leaf(-size * 0.14, -h * 0.8, -0.5, size * 0.2);
    leaf(size * 0.16, -h * 0.85, 0.5, size * 0.2);
  } else if (stage === 3) {
    leaf(-size * 0.24, -h * 0.4, -0.7, size * 0.28);
    leaf(size * 0.24, -h * 0.5, 0.7, size * 0.28);
    leaf(-size * 0.18, -h * 0.72, -0.5, size * 0.22);
    ctx.fillStyle = crop.flower;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.12, -h - size * 0.06 + Math.sin(a) * size * 0.12, size * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -h - size * 0.06, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else {
    leaf(-size * 0.26, -h * 0.35, -0.7, size * 0.3);
    leaf(size * 0.26, -h * 0.45, 0.7, size * 0.3);
    leaf(0, -h * 0.62, 0, size * 0.24);
    ctx.fillStyle = crop.fruit;
    if (cropIndex === 2) {
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.55, size * 0.42, size * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.55 - size * 0.34);
      ctx.quadraticCurveTo(size * 0.06, -h * 0.55 - size * 0.5, 0, -h * 0.55 - size * 0.42);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(-size * 0.16, -h * 0.55 - size * 0.14, size * 0.1, size * 0.06, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropIndex === 3) {
      ctx.beginPath();
      ctx.arc(0, -h * 0.5, size * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7ba05b';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * size * 0.12, -h * 0.5, size * 0.2, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    } else if (cropIndex === 4) {
      const tw = Math.sin(t / 500) * 0.15 + 1;
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#a78bfa';
      ctx.beginPath();
      ctx.arc(0, -h * 0.5, size * 0.44 * tw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const spots = [[-0.2, -0.62], [0.22, -0.58], [0, -0.34], [-0.28, -0.36], [0.26, -0.3]];
      for (const [dx, dy] of spots) {
        ctx.beginPath();
        ctx.arc(dx * size, dy * h, size * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(-size * 0.1, -h * 0.62, size * 0.06, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropIndex === 0) {
      for (const [dx, dy, ang] of [[-0.24, -0.5, -0.4], [0.2, -0.62, 0.35], [0.05, -0.42, 0.1]]) {
        ctx.save();
        ctx.translate(dx * size, dy * h);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.1, size * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      const spots = [[-0.24, -0.5], [0.22, -0.58], [0, -0.38]];
      for (const [dx, dy] of spots) {
        ctx.beginPath();
        ctx.arc(dx * size, dy * h, size * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(dx * size - size * 0.05, dy * h - size * 0.05, size * 0.045, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    }
  }
  ctx.restore();
}
