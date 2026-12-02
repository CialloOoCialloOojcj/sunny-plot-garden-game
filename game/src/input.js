// Sunny Plot — keyboard and mouse. One job: turn presses and clicks into intents.
import { plotAtPoint } from './render.js';
import { CROP_ORDER } from './config.js';

export function attachInput(canvas, world, actions) {
  function scalePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = scalePos(e);
    world.hover = plotAtPoint(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
  });
  canvas.addEventListener('click', (e) => {
    const p = scalePos(e);
    const plot = plotAtPoint(p.x, p.y);
    if (plot) {
      world.gardener = { ...plot };
      actions.useTool(plot.col, plot.row);
      return;
    }
    // HUD buttons (bottom bar): Sell all / End day
    if (p.x >= 980 && p.x <= 1090 && p.y >= 692 && p.y <= 726) actions.sellAll();
    if (p.x >= 1100 && p.x <= 1206 && p.y >= 692 && p.y <= 726) actions.endDay();
    // seed shop rows pick the crop (and the seeds tool)
    CROP_ORDER.forEach((id, i) => {
      const y = 458 + i * 36;
      if (p.x >= 36 && p.x <= 264 && p.y >= y && p.y <= y + 30) {
        world.crop = id;
        world.tool = 'seeds';
      }
    });
    // tool panel rows
    ['seeds', 'water', 'harvest'].forEach((id, i) => {
      const y = 296 + i * 38;
      if (p.x >= 36 && p.x <= 264 && p.y >= y && p.y <= y + 30) world.tool = id;
    });
  });

  window.addEventListener('keydown', (e) => {
    const g = world.gardener;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') g.row = Math.max(0, g.row - 1);
    else if (k === 'arrowdown' || k === 's') g.row = Math.min(2, g.row + 1);
    else if (k === 'arrowleft' || k === 'a') g.col = Math.max(0, g.col - 1);
    else if (k === 'arrowright' || k === 'd') g.col = Math.min(3, g.col + 1);
    else if (k === ' ') { e.preventDefault(); actions.useTool(g.col, g.row); }
    else if (k === '1') world.tool = 'seeds';
    else if (k === '2') world.tool = 'water';
    else if (k === '3') world.tool = 'harvest';
    else if (k === 'n') actions.endDay();
    else if (k === 's' && e.shiftKey) actions.sellAll();
    else if (k === 'b') actions.buySeed();
    else if (k === 'm') world.muted = !world.muted;
    else if (['4', '5', '6', '7'].includes(k)) {
      const idx = Number(k) - 4;
      if (CROP_ORDER[idx]) { world.crop = CROP_ORDER[idx]; world.tool = 'seeds'; }
    }
  });
}
