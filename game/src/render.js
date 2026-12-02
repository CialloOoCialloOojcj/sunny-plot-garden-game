// Sunny Plot — every pixel the player sees. One job: draw the garden and the HUD.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASONS, seasonOf, dayInSeason, isBoosted, sellPriceOf, FESTIVAL_DAY, FESTIVAL_GOAL_COINS } from './config.js';
import { stageOf, isMature } from './world.js';

export const VIEW = { w: 1280, h: 800 };
const BED = { x: 300, y: 130, w: 920, h: 520 };
const PLOT_GAP = 14;

export function plotRect(col, row) {
  const pw = (BED.w - PLOT_GAP * (GRID_COLS - 1)) / GRID_COLS;
  const ph = (BED.h - PLOT_GAP * (GRID_ROWS - 1)) / GRID_ROWS;
  return {
    x: BED.x + col * (pw + PLOT_GAP),
    y: BED.y + row * (ph + PLOT_GAP),
    w: pw,
    h: ph,
  };
}

export function plotAtPoint(x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const rc = plotRect(c, r);
      if (x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h) return { col: c, row: r };
    }
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, crop, stage, cx, cy, s) {
  // s = scale; plants are drawn with code, one look per crop per stage.
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // seeds: three little dots in the soil
    ctx.fillStyle = '#6b4a2f';
    for (const [dx, dy] of [[-8, 2], [0, -3], [8, 3]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: two small leaves
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3 * s, -10 * s, -10 * s, -13 * s);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3 * s, -10 * s, 10 * s, -13 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-9 * s, -13 * s, 5 * s, 3 * s, -0.5, 0, Math.PI * 2);
    ctx.ellipse(9 * s, -13 * s, 5 * s, 3 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    // growing: stem with leaves
    ctx.strokeStyle = '#3d7a33';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -20 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-9, -10, -0.7], [9, -14, 0.7], [-6, -18, -0.4]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 7 * s, 4 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 3) {
    // budding: taller stem, leaves, a bud in the crop's fruit colour
    ctx.strokeStyle = '#3d7a33';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -30 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-11, -14, -0.7], [11, -20, 0.7], [-8, -26, -0.4], [8, -28, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 8 * s, 4.5 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -34 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // mature: full plant, unmistakable fruit
    if (crop.id === 'sunflower') {
      ctx.strokeStyle = '#3d7a33';
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44 * s);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(-12 * s, -22 * s, 9 * s, 5 * s, -0.6, 0, Math.PI * 2);
      ctx.ellipse(12 * s, -30 * s, 9 * s, 5 * s, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7c948';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13 * s, -48 * s + Math.sin(a) * 13 * s, 6 * s, 3 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(0, -48 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-14 * s, -8 * s, -20 * s, -4 * s);
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14 * s, -8 * s, 20 * s, -4 * s);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(-14 * s, -12 * s, 9 * s, 5 * s, -0.5, 0, Math.PI * 2);
      ctx.ellipse(14 * s, -12 * s, 9 * s, 5 * s, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -12 * s, 13 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97a1f';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(0, -22 * s);
      ctx.lineTo(0, -3 * s);
      ctx.stroke();
    } else if (crop.id === 'frostberry') {
      ctx.strokeStyle = '#4a6b8a';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -32 * s);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy] of [[-10, -16], [10, -22], [-7, -28]]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, dy * s, 7 * s, 4 * s, dx > 0 ? 0.6 : -0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-6, -34], [6, -36], [0, -28]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc((dx - 1.5) * s, (dy - 1.5) * s, 1.4 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    } else {
      // radish: leafy top, red root shoulders showing
      ctx.fillStyle = crop.leaf;
      for (const [dx, rot] of [[-7, -0.5], [0, 0], [7, 0.5]]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, -22 * s, 5 * s, 12 * s, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -6 * s, 10 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9403a';
      ctx.beginPath();
      ctx.ellipse(0, -2 * s, 7 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawGardener(ctx, x, y, tool) {
  ctx.save();
  ctx.translate(x, y);
  // body: overalls
  ctx.fillStyle = '#4a7ec2';
  rr(ctx, -11, -26, 22, 26, 6);
  ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -34, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(0, -40, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a93f';
  ctx.beginPath();
  ctx.arc(0, -41, 8, Math.PI, 0);
  ctx.fill();
  // watering can in hand when watering
  if (tool === 'water') {
    ctx.fillStyle = '#7fb3d5';
    rr(ctx, 12, -24, 16, 10, 3);
    ctx.fill();
    ctx.strokeStyle = '#5b8fb0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, -20);
    ctx.lineTo(38, -26);
    ctx.stroke();
  }
  ctx.restore();
}

export function draw(ctx, world, now) {
  const season = seasonOf(world.day);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(1, season.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // sun
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1180, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(1180, 70, 50, 0, Math.PI * 2);
  ctx.fill();
  // grass
  ctx.fillStyle = '#79b657';
  ctx.fillRect(0, 110, VIEW.w, VIEW.h - 110);
  ctx.fillStyle = '#6aa84e';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % VIEW.w;
    const gy = 120 + ((i * 97) % 660);
    ctx.fillRect(gx, gy, 26, 4);
  }
  // fence behind beds
  ctx.fillStyle = '#b08a5a';
  ctx.fillRect(BED.x - 16, BED.y - 26, BED.w + 32, 10);
  for (let i = 0; i <= GRID_COLS; i++) {
    ctx.fillRect(BED.x - 16 + (i * (BED.w + 32)) / GRID_COLS - 4, BED.y - 34, 8, 22);
  }

  drawHUD(ctx, world);
  drawBeds(ctx, world, now);
  drawGardener(ctx, gardenerXY(world).x, gardenerXY(world).y, world.tool);
  drawParticles(ctx, world);
  drawToasts(ctx, world, now);
  if (world.dayReport) drawDayReport(ctx, world);
  if (world.festival) drawFestival(ctx, world);
}

export function gardenerXY(world) {
  const rc = plotRect(world.gardener.col, world.gardener.row);
  return { x: rc.x + rc.w / 2, y: rc.y + rc.h - 6 };
}

function drawBeds(ctx, world, now) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const plot = world.plots[r * GRID_COLS + c];
      const rc = plotRect(c, r);
      // soil
      ctx.fillStyle = plot.water > 0 ? '#5d3f27' : '#7a5230';
      rr(ctx, rc.x, rc.y, rc.w, rc.h, 12);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(rc.x + 12, rc.y + 22 + i * 44, rc.w - 24, 5);
      }
      // moisture drops
      if (plot.water > 0) {
        ctx.fillStyle = '#6db7e8';
        for (let i = 0; i < plot.water * 2; i++) {
          const dx = rc.x + 20 + ((i * 47) % (rc.w - 40));
          const dy = rc.y + rc.h - 14 - ((i * 29) % 26);
          ctx.beginPath();
          ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // crop
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        const bob = isMature(plot) ? Math.sin(now / 300 + c * 1.3 + r) * 1.5 : 0;
        if (plot.wilted) {
          ctx.strokeStyle = '#8a7a5a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(rc.x + rc.w / 2 - 8, rc.y + rc.h - 12);
          ctx.lineTo(rc.x + rc.w / 2, rc.y + rc.h - 34);
          ctx.lineTo(rc.x + rc.w / 2 + 8, rc.y + rc.h - 12);
          ctx.stroke();
        } else {
          drawCrop(ctx, crop, stageOf(plot), rc.x + rc.w / 2, rc.y + rc.h - 14 + bob, 1.15);
        }
        // ripe badge: gold pill, readable on dark soil
        if (isMature(plot)) {
          ctx.strokeStyle = 'rgba(255,215,77,0.9)';
          ctx.lineWidth = 3;
          rr(ctx, rc.x + 3, rc.y + 3, rc.w - 6, rc.h - 6, 10);
          ctx.stroke();
          ctx.fillStyle = '#ffd94d';
          rr(ctx, rc.x + rc.w / 2 - 26, rc.y + 8, 52, 20, 10);
          ctx.fill();
          ctx.fillStyle = '#7a4a12';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIPE!', rc.x + rc.w / 2, rc.y + 22);
        }
      }
      // hover / gardener cursor
      const hov = world.hover && world.hover.col === c && world.hover.row === r;
      const cur = world.gardener.col === c && world.gardener.row === r;
      if (hov || cur) {
        ctx.strokeStyle = hov ? '#ffffff' : '#ffd94d';
        ctx.lineWidth = hov ? 3 : 2.5;
        ctx.setLineDash(cur && !hov ? [6, 4] : []);
        rr(ctx, rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,251,240,0.94)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#6b4a2f';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 22);
  }
}

function drawHUD(ctx, world) {
  const season = seasonOf(world.day);
  // title + calendar
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('☀️ Sunny Plot', 24, 48);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#5d4630';
  ctx.fillText('A tiny garden, a whole season of choices.', 24, 72);
  // calendar panel
  panel(ctx, 24, 92, 252, 104, `📅 ${season.name} · Day ${dayInSeason(world.day)} of ${7}`);
  ctx.fillStyle = '#5d4630';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Garden day ${world.day} · ${season.name}`, 38, 140);
  // season dots
  SEASONS.forEach((s, i) => {
    ctx.fillStyle = s.id === season.id ? s.color : '#d8cdb8';
    ctx.beginPath();
    ctx.arc(40 + i * 26, 162, s.id === season.id ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  ctx.fillStyle = '#5d4630';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Festival Day ${FESTIVAL_DAY}: earn ${FESTIVAL_GOAL_COINS} coins`, 38, 188);
  // coins
  panel(ctx, 24, 204, 252, 56);
  ctx.fillStyle = '#8a6d1f';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`🪙 ${world.coins} coins`, 40, 230);
  ctx.fillStyle = '#5d4630';
  ctx.font = '12px sans-serif';
  ctx.fillText(`earned ${world.earned} · goal ${FESTIVAL_GOAL_COINS} by Day ${FESTIVAL_DAY}`, 40, 250);

  // tools panel
  panel(ctx, 24, 268, 252, 150, '🧰 Tools  (keys 1-3)');
  const tools = [
    { id: 'seeds', label: '🌱 Plant seeds', key: '1' },
    { id: 'water', label: '💧 Watering can', key: '2' },
    { id: 'harvest', label: '🧺 Harvest', key: '3' },
  ];
  tools.forEach((t, i) => {
    const y = 296 + i * 38;
    const active = world.tool === t.id;
    ctx.fillStyle = active ? '#ffe9a8' : '#f3ead6';
    rr(ctx, 36, y, 228, 30, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#d9a93f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#4a3220';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${t.label}`, 48, y + 20);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`[${t.key}]`, 252, y + 20);
    ctx.textAlign = 'left';
  });
  // seed shop
  panel(ctx, 24, 430, 252, 196, '🌾 Seed shop  (B to buy)');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 458 + i * 36;
    const selected = world.tool === 'seeds' && world.crop === id;
    ctx.fillStyle = selected ? '#e2f3d8' : '#f7f1e3';
    rr(ctx, 36, y, 228, 30, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#6aa84e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(52, y + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${crop.name} · ${crop.seedCost}🪙`, 66, y + 19);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    const boosted = isBoosted(crop, world.day);
    ctx.fillText(`×${world.seeds[id]}${boosted ? ' ★in season' : ''}`, 252, y + 19);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#5d4630';
  ctx.font = '12px sans-serif';
  ctx.fillText('★ In-season crops grow faster', 38, 606);
  ctx.fillText('  and sell for 1.5×.', 38, 622);

  // inventory bar (bottom)
  panel(ctx, 300, 668, 920, 112, '🎒 Inventory');
  ctx.fillStyle = '#5d4630';
  ctx.font = '15px sans-serif';
  let ix = 316;
  ctx.fillText('Seeds:', ix, 706);
  ix += 62;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(ix + 8, 700, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillText(`${crop.name} ×${world.seeds[id]}`, ix + 20, 706);
    ix += 118;
  }
  ix = 316;
  ctx.fillStyle = '#5d4630';
  ctx.fillText('Harvest:', ix, 742);
  ix += 78;
  let anyHarvest = false;
  for (const id of CROP_ORDER) {
    if (world.harvest[id] > 0) anyHarvest = true;
  }
  if (!anyHarvest) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px sans-serif';
    ctx.fillText('nothing yet — ripe crops glow gold, harvest them!', ix, 742);
  } else {
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      const n = world.harvest[id];
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(ix + 8, 736, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3220';
      ctx.fillText(`${crop.name} ×${n} (${sellPriceOf(crop, world.day)}🪙)`, ix + 20, 742);
      ix += 150;
    }
  }
  // buttons
  drawButton(ctx, 980, 692, 110, 34, 'Sell all (S)', '#6aa84e');
  drawButton(ctx, 1100, 692, 106, 34, 'End day (N)', '#d9a93f');
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.fillText('Arrows / WASD move · Space uses tool · M mutes', 316, 768);
}

function drawButton(ctx, x, y, w, h, label, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 22);
  ctx.textAlign = 'left';
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawToasts(ctx, world, now) {
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  world.toasts.forEach((t, i) => {
    ctx.globalAlpha = Math.max(0, 1 - t.t / 2.4);
    ctx.fillStyle = 'rgba(74,50,32,0.9)';
    const w = ctx.measureText(t.text).width + 28;
    rr(ctx, VIEW.w / 2 - w / 2, 96 + i * 34, w, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.fillText(t.text, VIEW.w / 2, 115 + i * 34);
  });
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawDayReport(ctx, world) {
  const r = world.dayReport;
  ctx.fillStyle = 'rgba(74,50,32,0.92)';
  rr(ctx, VIEW.w / 2 - 260, 330, 520, 84, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`☀️ Day ${r.day} — ${seasonOf(r.day).name}`, VIEW.w / 2, 362);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '15px sans-serif';
  ctx.fillText(r.text, VIEW.w / 2, 388);
  ctx.textAlign = 'left';
}

function drawFestival(ctx, world) {
  const f = world.festival;
  ctx.fillStyle = 'rgba(40,26,12,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, VIEW.w / 2 - 300, 240, 600, 240, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a93f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.won ? '🎉 Harvest Festival!' : '🌾 Harvest Festival', VIEW.w / 2, 300);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#5d4630';
  ctx.fillText(
    f.won
      ? `You earned ${f.coins} coins by Day ${FESTIVAL_DAY} — the garden threw a party for you.`
      : `You earned ${f.coins} coins — short of ${FESTIVAL_GOAL_COINS}, but the garden keeps growing.`,
    VIEW.w / 2, 336,
    560,
  );
  ctx.fillText('Keep playing: every season brings a new favourite crop.', VIEW.w / 2, 366);
  ctx.fillStyle = '#6aa84e';
  rr(ctx, VIEW.w / 2 - 110, 396, 220, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Keep gardening →', VIEW.w / 2, 421);
  ctx.textAlign = 'left';
}
