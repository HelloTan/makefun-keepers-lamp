// The Keeper's Lamp — everything the player sees, painted on one canvas.
// No images, no fonts from the network: every wall, ship, face and icon is
// drawn here from shapes, so the game is a handful of files and loads
// nothing at all. The room is 1280x720 logical pixels; the page scales it.
import { FIELD, FLOOR_TOP, FLOOR_Y, HOTSPOTS, PALETTE, FONT, UI_FONT } from './config.js';
import { createRandom } from './random.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

// Stars and grain, fixed once from a seed so every load paints the same sky.
const skyRandom = createRandom(7);
const STARS = Array.from({ length: 70 }, () => ({
  x: 760 + skyRandom() * 260,
  y: 60 + skyRandom() * 200,
  r: 0.6 + skyRandom() * 1.4,
  a: 0.35 + skyRandom() * 0.65,
}));
const GRAIN = Array.from({ length: 500 }, () => ({
  x: skyRandom() * FIELD.width,
  y: skyRandom() * FIELD.height,
  a: skyRandom() * 0.05,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWindow(ctx, world, t) {
  const cx = 880;
  const cy = 238;
  const r = 150;
  // Night sky.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars and moon.
  for (const star of STARS) {
    ctx.globalAlpha = star.a * (0.8 + 0.2 * Math.sin(t * 0.7 + star.x));
    ctx.fillStyle = '#e8eef7';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(985, 130, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyTop;
  ctx.beginPath();
  ctx.arc(975, 124, 22, 0, Math.PI * 2);
  ctx.fill();
  // Sea and three waiting ships.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(cx - r, 300, r * 2, 120);
  ctx.strokeStyle = 'rgba(180, 210, 230, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - r, 316 + i * 22);
    ctx.quadraticCurveTo(cx - 60 + i * 40, 310 + i * 22, cx + r, 318 + i * 22);
    ctx.stroke();
  }
  const ships = [
    { x: 800, y: 330, s: 1.0 },
    { x: 905, y: 352, s: 0.8 },
    { x: 995, y: 322, s: 0.65 },
  ];
  for (const ship of ships) {
    const s = ship.s;
    ctx.fillStyle = '#0a1420';
    ctx.beginPath();
    ctx.moveTo(ship.x - 34 * s, ship.y);
    ctx.lineTo(ship.x + 34 * s, ship.y);
    ctx.lineTo(ship.x + 24 * s, ship.y + 12 * s);
    ctx.lineTo(ship.x - 24 * s, ship.y + 12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(ship.x - 2 * s, ship.y - 34 * s, 4 * s, 34 * s);
    ctx.beginPath();
    ctx.moveTo(ship.x - 2 * s, ship.y - 34 * s);
    ctx.lineTo(ship.x + 18 * s, ship.y - 8 * s);
    ctx.lineTo(ship.x - 2 * s, ship.y - 8 * s);
    ctx.closePath();
    ctx.fill();
    if (world.lampLit) {
      // The ships answer the lamp, one warm lantern each.
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.arc(ship.x, ship.y - 38 * s, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 210, 122, 0.5)';
      ctx.beginPath();
      ctx.moveTo(ship.x, ship.y + 12 * s);
      ctx.lineTo(ship.x, ship.y + 52 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Brass ring and crossbars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function drawTableAndLamp(ctx, world, t) {
  // Table.
  ctx.fillStyle = PALETTE.tableDark;
  ctx.fillRect(170, 468, 360, 16);
  ctx.fillStyle = PALETTE.table;
  ctx.fillRect(176, 484, 348, 14);
  ctx.fillStyle = PALETTE.tableDark;
  ctx.fillRect(196, 498, 18, 58);
  ctx.fillRect(486, 498, 18, 58);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(176, 488 + i * 3);
    ctx.lineTo(524, 488 + i * 3);
    ctx.stroke();
  }
  // The great lamp: brass base, glass chamber, chimney.
  const lx = 350;
  const ly = 392;
  const lit = world.lampLit;
  const oiled = world.lampOiled;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 260);
    glow.addColorStop(0, 'rgba(255, 184, 77, 0.55)');
    glow.addColorStop(1, 'rgba(255, 184, 77, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 34, ly + 52, 68, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 26, ly + 38, 52, 16);
  ctx.beginPath();
  ctx.moveTo(lx - 14, ly + 38);
  ctx.lineTo(lx - 8, ly - 46);
  ctx.lineTo(lx + 8, ly - 46);
  ctx.lineTo(lx + 14, ly + 38);
  ctx.closePath();
  ctx.fillStyle = lit ? PALETTE.lampCore : oiled ? '#7a6a4a' : PALETTE.glassDark;
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 6, 7, 16 + 3 * Math.sin(t * 5), 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 6, ly - 40);
    ctx.lineTo(lx - 2, ly + 30);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 10, ly - 58, 20, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 16, ly - 62, 32, 6);
}

function drawShelfAndMatches(ctx, world) {
  // Shelf by the door, with the box of matches.
  ctx.fillStyle = PALETTE.tableDark;
  ctx.fillRect(96, 336, 120, 12);
  ctx.fillStyle = PALETTE.table;
  ctx.fillRect(100, 348, 112, 8);
  if (!world.matchesTaken) {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, 128, 300, 46, 30, 3);
    ctx.fill();
    ctx.fillStyle = '#f5ead6';
    ctx.font = 'bold 11px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 151, 319);
    ctx.fillStyle = '#f5ead6';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(132 + i * 10, 296, 3, 6);
  }
  // A small framed picture of a lighthouse, for the room's story: a striped
  // tower with a lamp room and a dome, on a rocky base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(216, 250, 74, 96);
  ctx.fillStyle = '#22405a';
  ctx.fillRect(222, 256, 62, 84);
  // Rocks and sea.
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath();
  ctx.moveTo(222, 340);
  ctx.lineTo(284, 340);
  ctx.lineTo(272, 322);
  ctx.lineTo(234, 322);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c5a78';
  ctx.fillRect(222, 318, 62, 8);
  // Striped tower.
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(246, 272, 14, 50);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(246, 282, 14, 8);
  ctx.fillRect(246, 300, 14, 8);
  // Lamp room, dome, and light.
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(243, 262, 20, 10);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(246, 264, 14, 6);
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.moveTo(241, 262);
  ctx.lineTo(265, 262);
  ctx.lineTo(260, 254);
  ctx.lineTo(246, 254);
  ctx.closePath();
  ctx.fill();
}

function drawOilCan(ctx, world) {
  if (world.oilTaken) return;
  const x = 566;
  const y = 582;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.ellipse(x, y + 22, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, x - 22, y - 18, 44, 40, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 10);
  ctx.quadraticCurveTo(x + 44, y - 22, x + 40, y - 38);
  ctx.lineTo(x + 32, y - 38);
  ctx.quadraticCurveTo(x + 34, y - 20, x + 18, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x - 22, y + 2, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 8, y - 26, 16, 8);
}

function drawMaren(ctx, world, t) {
  const x = 1020;
  const feet = 556;
  const bob = Math.sin(t * 1.4) * 1.5;
  // Walking stick.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 52, feet - 108 + bob);
  ctx.lineTo(x + 58, feet);
  ctx.stroke();
  // Shawl: a big readable triangle, the keeper's silhouette.
  ctx.fillStyle = PALETTE.marenShawlDark;
  ctx.beginPath();
  ctx.moveTo(x - 52, feet);
  ctx.lineTo(x - 30, feet - 150 + bob);
  ctx.lineTo(x + 34, feet - 150 + bob);
  ctx.lineTo(x + 54, feet);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.marenShawl;
  ctx.beginPath();
  ctx.moveTo(x - 40, feet - 6);
  ctx.lineTo(x - 24, feet - 138 + bob);
  ctx.lineTo(x + 28, feet - 138 + bob);
  ctx.lineTo(x + 42, feet - 6);
  ctx.closePath();
  ctx.fill();
  // Apron and hands.
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.moveTo(x - 16, feet - 96 + bob);
  ctx.lineTo(x + 18, feet - 96 + bob);
  ctx.lineTo(x + 24, feet - 8);
  ctx.lineTo(x - 22, feet - 8);
  ctx.closePath();
  ctx.fill();
  // Head, grey bun, kind face.
  ctx.fillStyle = PALETTE.marenSkin;
  ctx.beginPath();
  ctx.arc(x + 2, feet - 168 + bob, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.marenHair;
  ctx.beginPath();
  ctx.arc(x + 2, feet - 178 + bob, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, feet - 192 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.arc(x - 5, feet - 170 + bob, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 9, feet - 170 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + 2, feet - 160 + bob, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  if (world.lampLit) {
    // She smiles wider when the lamp is lit.
    ctx.beginPath();
    ctx.arc(x + 2, feet - 162 + bob, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
}

function drawPip(ctx, world) {
  const pip = world.pip;
  const feet = FLOOR_Y;
  const x = pip.x;
  const walk = pip.walking ? Math.sin(pip.walkPhase) * 7 : 0;
  const bob = pip.walking ? Math.abs(Math.sin(pip.walkPhase)) * 2 : Math.sin(world.elapsed * 1.4) * 1;
  ctx.save();
  ctx.translate(x, feet - bob);
  ctx.scale(pip.facing, 1);
  // Legs.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + walk, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - walk, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.pipCoat;
  roundRect(ctx, -15, -66, 30, 36, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.pipCoatDark;
  ctx.fillRect(-15, -40, 30, 6);
  // Satchel.
  ctx.fillStyle = '#8a6420';
  roundRect(ctx, -24, -48, 14, 18, 3);
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = PALETTE.pipSkin;
  ctx.beginPath();
  ctx.arc(2, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.pipCap;
  ctx.beginPath();
  ctx.arc(2, -80, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -82, 28, 5);
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.arc(7, -77, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspotGlow(ctx, world, t) {
  const hover = world.hover;
  if (!hover || hover === 'floor') return;
  const spot = HOTSPOTS.find((s) => s.id === hover);
  if (!spot) return;
  const pulse = 0.55 + 0.25 * Math.sin(t * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  if (spot.w !== undefined) {
    roundRect(ctx, spot.x - spot.w / 2 - 8, spot.y - spot.h / 2 - 8, spot.w + 16, spot.h + 16, 18);
  } else {
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r + 6, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

function drawInventoryIcon(ctx, item, x, y, size) {
  if (item === 'oil') {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x + size * 0.2, y + size * 0.3, size * 0.55, size * 0.5, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.7, y + size * 0.35);
    ctx.quadraticCurveTo(x + size * 0.95, y + size * 0.2, x + size * 0.9, y + size * 0.05);
    ctx.lineTo(x + size * 0.8, y + size * 0.05);
    ctx.quadraticCurveTo(x + size * 0.82, y + size * 0.25, x + size * 0.68, y + size * 0.38);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, x + size * 0.12, y + size * 0.3, size * 0.76, size * 0.45, 3);
    ctx.fill();
    ctx.fillStyle = '#f5ead6';
    ctx.font = `bold ${Math.round(size * 0.16)}px ` + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', x + size / 2, y + size * 0.62);
    ctx.fillStyle = '#f5ead6';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + size * (0.22 + i * 0.16), y + size * 0.2, 2, 5);
  }
}

function drawInventory(ctx, world) {
  const y = 652;
  ctx.fillStyle = PALETTE.inventory;
  ctx.fillRect(0, y, FIELD.width, FIELD.height - y);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, y, FIELD.width, 2);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 13px ' + UI_FONT;
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 24, y + 24);
  const slots = ['oil', 'matches'];
  slots.forEach((item, i) => {
    const x = 120 + i * 72;
    const held = world.inventory.includes(item);
    const selected = world.selected === item;
    ctx.fillStyle = selected ? '#4a3416' : PALETTE.slot;
    roundRect(ctx, x, y + 8, 56, 52, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.slotEdge;
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, y + 8, 56, 52, 8);
    ctx.stroke();
    if (held) {
      drawInventoryIcon(ctx, item, x, y + 8, 56);
    } else {
      ctx.fillStyle = '#5a4636';
      ctx.font = '11px ' + UI_FONT;
      ctx.textAlign = 'center';
      ctx.fillText(item === 'oil' ? 'oil' : 'matches', x + 28, y + 40);
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + UI_FONT;
  ctx.textAlign = 'left';
  const hint = world.selected
    ? `Holding the ${world.selected === 'oil' ? 'oil can' : 'matches'} — click something to use it.`
    : 'Click a thing in the room to walk to it. Click an item in your satchel, then click something to use it.';
  ctx.fillText(hint, 300, y + 40);
  if (world.lampOiled && !world.lampLit) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = '600 13px ' + UI_FONT;
    ctx.fillText('The wick is oiled — it only needs a flame.', 300, y + 40);
  }
}

function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const x = 190;
  const y = 508;
  const w = 900;
  const h = 128;
  ctx.fillStyle = 'rgba(20, 13, 16, 0.92)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  const { speaker, text } = world.dialogue;
  ctx.textAlign = 'left';
  let textY = y + 34;
  if (speaker) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = '600 15px ' + UI_FONT;
    ctx.fillText(speaker, x + 24, y + 30);
    textY = y + 58;
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px ' + FONT;
  const lines = wrapText(ctx, text, w - 48);
  lines.forEach((line, i) => ctx.fillText(line, x + 24, textY + i * 26));
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px ' + UI_FONT;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▼', x + w - 18, y + h - 12);
}

function drawCursor(ctx, world) {
  if (!world.mouse.inside || world.screen !== SCREEN_PLAY) return;
  const { x, y } = world.mouse;
  const hover = world.hover;
  const spot = hover && hover !== 'floor' ? HOTSPOTS.find((s) => s.id === hover) : null;
  ctx.save();
  ctx.translate(x, y);
  // Ring.
  ctx.strokeStyle = spot ? PALETTE.accent : 'rgba(245, 234, 214, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.stroke();
  // Glyph: what the click will answer.
  ctx.fillStyle = spot ? PALETTE.accent : '#f5ead6';
  ctx.strokeStyle = spot ? PALETTE.accent : '#f5ead6';
  if (!spot) {
    // Walk: a little boot.
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(-6, -6);
    ctx.lineTo(2, -6);
    ctx.lineTo(2, -1);
    ctx.lineTo(7, 3);
    ctx.lineTo(7, 6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
  } else if (spot.kind === 'look') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (spot.kind === 'talk') {
    roundRect(ctx, -8, -7, 16, 11, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-6, 9);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
  } else if (spot.kind === 'take') {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 1, 6, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.lineTo(-6, 6);
    ctx.moveTo(-2, -3);
    ctx.lineTo(-2, 6);
    ctx.moveTo(2, -3);
    ctx.lineTo(2, 6);
    ctx.moveTo(6, 1);
    ctx.lineTo(6, 5);
    ctx.stroke();
  } else {
    // Use: a flame.
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(6, -2, 5, 3);
    ctx.quadraticCurveTo(4, 8, 0, 8);
    ctx.quadraticCurveTo(-4, 8, -5, 3);
    ctx.quadraticCurveTo(-6, -2, 0, -9);
    ctx.fill();
  }
  // Label.
  const label = spot ? spot.label : 'Walk here';
  ctx.font = '600 13px ' + UI_FONT;
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(20, 13, 16, 0.9)';
  roundRect(ctx, 16, 8, w, 24, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.fillText(label, 25, 25);
  ctx.restore();
}

function drawRoom(ctx, world, t) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FLOOR_TOP);
  // Wainscot.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 500, FIELD.width, 56);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, 498, FIELD.width, 4);
  // Floor planks.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.floor : PALETTE.floorDark;
    ctx.fillRect(0, FLOOR_TOP + i * 28, FIELD.width, 28);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_TOP + i * 28);
    ctx.lineTo(FIELD.width, FLOOR_TOP + i * 28);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.floorLight;
  ctx.fillRect(0, FLOOR_TOP, FIELD.width, 4);
  drawWindow(ctx, world, t);
  drawShelfAndMatches(ctx, world);
  drawTableAndLamp(ctx, world, t);
  drawOilCan(ctx, world);
  drawMaren(ctx, world, t);
  drawPip(ctx, world);
  // Warm wash when the lamp is lit.
  if (world.lampLit) {
    const wash = ctx.createRadialGradient(350, 392, 40, 640, 360, 900);
    wash.addColorStop(0, 'rgba(255, 190, 90, 0.14)');
    wash.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  // Grain, the same every load.
  ctx.fillStyle = '#000';
  for (const dot of GRAIN) {
    ctx.globalAlpha = dot.a;
    ctx.fillRect(dot.x, dot.y, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
  drawHotspotGlow(ctx, world, t);
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(16, 10, 18, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '600 20px ' + UI_FONT;
  ctx.fillText('A TINY POINT-AND-CLICK TALE', FIELD.width / 2, 168);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '64px ' + FONT;
  ctx.fillText('The Keeper’s Lamp', FIELD.width / 2, 238);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'italic 21px ' + FONT;
  ctx.fillText('Night has fallen, the great lamp is out, and three ships are waiting.', FIELD.width / 2, 282);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '18px ' + UI_FONT;
  const howto = [
    'Click a thing in the room — Pip walks over and answers it.',
    'Click Maren to talk, the oil can and matches to take them.',
    'Click an item in your satchel, then click the lamp to use it.',
  ];
  howto.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 348 + i * 30));
  ctx.fillStyle = 0.6 + 0.4 * Math.sin(t * 2.5) > 0 ? PALETTE.accent : PALETTE.accent;
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 2.5);
  ctx.font = '600 22px ' + UI_FONT;
  ctx.fillText('— Click to begin —', FIELD.width / 2, 486);
  ctx.globalAlpha = 1;
}

function drawEnding(ctx, world) {
  ctx.fillStyle = 'rgba(24, 14, 8, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '56px ' + FONT;
  ctx.fillText('The light is back.', FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 22px ' + FONT;
  ctx.fillText('Three ships dip their lanterns. Maren is already asleep in her chair, smiling.', FIELD.width / 2, 296);
  const seconds = Math.max(1, Math.round(world.endingAt));
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  ctx.font = '18px ' + UI_FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(
    `Lit in ${world.steps} moves · ${minutes > 0 ? `${minutes}m ` : ''}${secs}s of play`,
    FIELD.width / 2,
    344,
  );
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '600 20px ' + UI_FONT;
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(world.elapsed * 2.5);
  ctx.fillText('— Click to play again —', FIELD.width / 2, 420);
  ctx.globalAlpha = 1;
}

/** Paint the whole game for this moment. `t` is seconds, fixed in shot mode. */
export function render(ctx, world, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawRoom(ctx, world, t);
  if (world.screen === SCREEN_PLAY || world.screen === SCREEN_END) {
    drawInventory(ctx, world);
    drawDialogue(ctx, world);
  }
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world, t);
  if (world.screen === SCREEN_END) drawEnding(ctx, world);
  drawCursor(ctx, world);
}
