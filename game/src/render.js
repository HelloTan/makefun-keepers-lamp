// The Keeper's Lamp — the painted room: every pixel the player sees.
// One export: render(ctx, world, t). The room is a fixed 1280x720 canvas;
// the loop hands in the world and a clock for flicker, sway and shimmer.
// The art is flat vector painting: warm dusk walls, a round window on the
// night sea, a brass lamp, old Maren in her shawl, and Pip in his red cap.
import { FIELD, FLOOR_Y, FLOOR_TOP, PIP, HOTSPOTS, PALETTE, FONT, UI_FONT } from './config.js';
import { SCREEN_TITLE, SCREEN_END } from './world.js';
import { createRandom } from './random.js';

// Fixed decoration, seeded so every run paints the same room: stars in the
// window, seams between the floor planks, dust in the lamplight.
const starDice = createRandom(11);
const STARS = [];
for (let i = 0; i < 48; i += 1) {
  STARS.push({
    x: 740 + starDice() * 280,
    y: 96 + starDice() * 280,
    r: 0.6 + starDice() * 1.3,
    phase: starDice() * 6.28,
  });
}
const seamDice = createRandom(23);
const SEAMS = [[], [], []];
for (let band = 0; band < 3; band += 1) {
  let x = 60 + seamDice() * 160;
  while (x < 1240) {
    SEAMS[band].push(x);
    x += 170 + seamDice() * 130;
  }
}

// ---- small canvas helpers: each one leaves the path ready to fill/stroke ----
function disc(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}

function hoop(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

function box(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r);
  c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h);
  c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r);
  c.arcTo(x, y, x + r, y, r);
  c.closePath();
}

function seg(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function shape(c, points) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
}

function label(c, text, x, y, font, color, align = 'left') {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillText(text, x, y);
}

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Split a line into as many rows as fit in maxW at the canvas's current font.
function fold(c, text, maxW) {
  const words = text.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    const trial = row === '' ? word : `${row} ${word}`;
    if (c.measureText(trial).width <= maxW || row === '') row = trial;
    else {
      rows.push(row);
      row = word;
    }
  }
  if (row !== '') rows.push(row);
  return rows;
}

// ---- the room: dusk walls, wainscot, plank floor, table, shelf, picture ----
function paintRoom(c, world, t) {
  const wall = c.createLinearGradient(0, 0, 0, FLOOR_TOP);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  c.fillStyle = wall;
  c.fillRect(0, 0, FIELD.width, FLOOR_TOP);

  // Wainscot: a darker band with a rail along its top edge.
  c.fillStyle = PALETTE.wainscot;
  c.fillRect(0, 498, FIELD.width, FLOOR_TOP - 498);
  c.fillStyle = PALETTE.brassDark;
  c.fillRect(0, 498, FIELD.width, 3);

  // Floor planks: three bands, each a shade darker, seams seeded per band.
  const bands = [
    [FLOOR_TOP, 597, PALETTE.floorLight],
    [597, 638, PALETTE.floor],
    [638, 720, PALETTE.floorDark],
  ];
  for (let b = 0; b < bands.length; b += 1) {
    const [top, bottom, color] = bands[b];
    c.fillStyle = color;
    c.fillRect(0, top, FIELD.width, bottom - top);
    c.strokeStyle = 'rgba(20, 10, 6, 0.5)';
    c.lineWidth = 2;
    seg(c, 0, top, FIELD.width, top);
    for (const sx of SEAMS[b]) {
      c.strokeStyle = 'rgba(20, 10, 6, 0.35)';
      seg(c, sx, top + 2, sx, bottom - 2);
    }
  }
  c.strokeStyle = 'rgba(20, 10, 6, 0.6)';
  c.lineWidth = 3;
  seg(c, 0, FLOOR_TOP, FIELD.width, FLOOR_TOP);

  // The long table the lamp stands on: slab top, apron, two legs.
  c.fillStyle = PALETTE.table;
  c.fillRect(145, 470, 335, 16);
  c.fillStyle = PALETTE.tableDark;
  c.fillRect(145, 486, 335, 14);
  c.fillRect(168, 500, 18, FLOOR_TOP - 500);
  c.fillRect(438, 500, 18, FLOOR_TOP - 500);
  c.fillStyle = 'rgba(255, 220, 160, 0.12)';
  c.fillRect(145, 470, 335, 3);

  // The shelf by the door, holding the box of matches.
  c.fillStyle = PALETTE.tableDark;
  c.fillRect(70, 344, 120, 8);
  c.fillRect(82, 352, 10, 14);
  c.fillRect(168, 352, 10, 14);

  // A framed picture of a lighthouse on the wall, brass frame.
  c.fillStyle = PALETTE.brass;
  c.fillRect(190, 250, 72, 110);
  c.fillStyle = PALETTE.glassDark;
  c.fillRect(197, 257, 58, 96);
  c.fillStyle = '#274b63';
  c.fillRect(197, 257, 58, 56);
  c.fillStyle = PALETTE.sea;
  c.fillRect(197, 313, 58, 40);
  c.fillStyle = '#e8e2d4';
  c.fillRect(219, 266, 14, 62);
  c.fillStyle = PALETTE.pipCap;
  c.fillRect(219, 276, 14, 10);
  c.fillRect(219, 296, 14, 10);
  c.fillStyle = PALETTE.brassDark;
  c.fillRect(217, 260, 18, 6);
}

// ---- the round window: night sky, moon, sea, three waiting ships ----
function paintWindow(c, world, t) {
  const cx = 880;
  const cy = 238;
  const r = 152;
  c.save();
  disc(c, cx, cy, r);
  c.clip();

  const sky = c.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  c.fillStyle = sky;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Stars, twinkling slowly on the fixed clock.
  for (const star of STARS) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + star.phase));
    c.globalAlpha = tw;
    c.fillStyle = '#f4ead0';
    disc(c, star.x, star.y, star.r);
    c.fill();
  }
  c.globalAlpha = 1;

  // A crescent moon in the upper right of the glass.
  c.fillStyle = PALETTE.moon;
  disc(c, 962, 158, 24);
  c.fill();
  c.fillStyle = PALETTE.skyTop;
  disc(c, 972, 150, 20);
  c.fill();

  // The sea: a dark band with slow wave lines.
  c.fillStyle = PALETTE.sea;
  c.fillRect(cx - r, 312, r * 2, r);
  c.strokeStyle = 'rgba(180, 210, 230, 0.25)';
  c.lineWidth = 2;
  for (let w = 0; w < 4; w += 1) {
    const wy = 326 + w * 16;
    const drift = Math.sin(t * 0.5 + w * 1.7) * 6;
    seg(c, cx - r + 12 + drift, wy, cx + r - 12 + drift, wy);
  }

  // Three ships, lanterns swinging at their masts; lit, they dip in answer.
  const ships = [
    { x: 798, hull: 46, mast: 52 },
    { x: 884, hull: 56, mast: 64 },
    { x: 962, hull: 42, mast: 48 },
  ];
  for (let i = 0; i < ships.length; i += 1) {
    const s = ships[i];
    const dip = world.lampLit ? 7 : 0;
    const sway = Math.sin(t * 0.8 + i * 2.1) * 2;
    const deckY = 342 + dip;
    c.fillStyle = '#0a1826';
    shape(c, [
      [s.x - s.hull / 2, deckY],
      [s.x + s.hull / 2, deckY],
      [s.x + s.hull / 2 - 8, deckY + 12],
      [s.x - s.hull / 2 + 8, deckY + 12],
    ]);
    c.fill();
    c.strokeStyle = '#0a1826';
    c.lineWidth = 3;
    seg(c, s.x, deckY, s.x, deckY - s.mast);
    c.fillStyle = '#12283e';
    shape(c, [
      [s.x, deckY - s.mast],
      [s.x, deckY - 8],
      [s.x + 20 + sway, deckY - 8],
    ]);
    c.fill();
    if (world.lampLit) {
      const glow = c.createRadialGradient(s.x, deckY - s.mast - 4, 1, s.x, deckY - s.mast - 4, 16);
      glow.addColorStop(0, 'rgba(255, 200, 90, 0.95)');
      glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
      c.fillStyle = glow;
      disc(c, s.x, deckY - s.mast - 4, 16);
      c.fill();
    }
    c.fillStyle = world.lampLit ? PALETTE.lampCore : '#8a7a5a';
    disc(c, s.x, deckY - s.mast - 4, 4);
    c.fill();
  }
  c.restore();

  // Brass ring and cross mullions over the glass.
  c.strokeStyle = PALETTE.brass;
  c.lineWidth = 10;
  hoop(c, cx, cy, r);
  c.strokeStyle = PALETTE.brassDark;
  c.lineWidth = 2;
  hoop(c, cx, cy, r - 7);
  c.strokeStyle = PALETTE.brass;
  c.lineWidth = 7;
  seg(c, cx, cy - r, cx, cy + r);
  seg(c, cx - r, cy, cx + r, cy);
}

// ---- the great lamp: brass, dark glass, and — once lit — gold fire ----
function paintLamp(c, world, t) {
  const lx = 350;
  if (world.lampLit) {
    const flick = 1 + 0.07 * Math.sin(t * 7) + 0.05 * Math.sin(t * 13.7);
    const wash = c.createRadialGradient(lx, 392, 20, lx, 392, 430 * flick);
    wash.addColorStop(0, 'rgba(255, 184, 77, 0.42)');
    wash.addColorStop(0.55, 'rgba(255, 184, 77, 0.14)');
    wash.addColorStop(1, 'rgba(255, 184, 77, 0)');
    c.fillStyle = wash;
    c.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  // Brass foot and stem, standing on the table top.
  c.fillStyle = PALETTE.brassDark;
  c.fillRect(lx - 30, 462, 60, 8);
  c.fillStyle = PALETTE.brass;
  shape(c, [
    [lx - 26, 470],
    [lx + 26, 470],
    [lx + 18, 448],
    [lx - 18, 448],
  ]);
  c.fill();
  c.fillStyle = PALETTE.brassDark;
  c.fillRect(lx - 5, 420, 10, 30);

  // The glass chamber: dark and cold, or warm with the flame inside.
  const glass = c.createLinearGradient(lx - 22, 0, lx + 22, 0);
  if (world.lampLit) {
    glass.addColorStop(0, PALETTE.lampGlow);
    glass.addColorStop(0.5, PALETTE.lampCore);
    glass.addColorStop(1, PALETTE.lampGlow);
  } else {
    glass.addColorStop(0, '#22364a');
    glass.addColorStop(0.5, PALETTE.glassDark);
    glass.addColorStop(1, '#1c2f42');
  }
  c.fillStyle = glass;
  box(c, lx - 22, 348, 44, 102, 10);
  c.fill();
  c.strokeStyle = PALETTE.brass;
  c.lineWidth = 3;
  box(c, lx - 22, 348, 44, 102, 10);
  c.stroke();
  // Brass collar and finial on top.
  c.fillStyle = PALETTE.brass;
  c.fillRect(lx - 26, 336, 52, 12);
  disc(c, lx, 332, 7);
  c.fill();

  // The wick: black with old smoke, glistening once oiled.
  c.fillStyle = '#14100c';
  c.fillRect(lx - 3, 424, 6, 24);
  if (world.lampOiled && !world.lampLit) {
    c.strokeStyle = 'rgba(255, 240, 200, 0.9)';
    c.lineWidth = 2;
    seg(c, lx - 1, 428, lx - 1, 444);
  }

  // The flame: a teardrop that leans and flickers on the fixed clock.
  if (world.lampLit) {
    const lean = Math.sin(t * 5.3) * 3;
    const tall = 34 + Math.sin(t * 9.1) * 3;
    c.fillStyle = PALETTE.lampGlow;
    c.beginPath();
    c.moveTo(lx + lean, 424 - tall);
    c.bezierCurveTo(lx + 13, 424 - tall * 0.55, lx + 9, 424, lx + lean, 424);
    c.bezierCurveTo(lx - 9, 424, lx - 13, 424 - tall * 0.55, lx + lean, 424 - tall);
    c.fill();
    c.fillStyle = PALETTE.lampCore;
    c.beginPath();
    c.moveTo(lx + lean * 0.6, 424 - tall * 0.62);
    c.bezierCurveTo(lx + 7, 424 - tall * 0.3, lx + 5, 424, lx + lean * 0.6, 424);
    c.bezierCurveTo(lx - 5, 424, lx - 7, 424 - tall * 0.3, lx + lean * 0.6, 424 - tall * 0.62);
    c.fill();
  }
}

// ---- the oil can on the floor by the table, until Pip takes it ----
function paintOilCan(c, world) {
  if (world.oilTaken) return;
  const ox = 566;
  const oy = 582;
  c.fillStyle = 'rgba(0, 0, 0, 0.35)';
  c.beginPath();
  c.ellipse(ox, 602, 34, 6, 0, 0, Math.PI * 2);
  c.fill();
  // Spout, leaning up to the left.
  c.strokeStyle = PALETTE.brassDark;
  c.lineWidth = 7;
  c.lineCap = 'round';
  seg(c, ox - 18, oy - 6, ox - 38, oy - 26);
  // Handle, a hoop on the right.
  c.strokeStyle = PALETTE.brass;
  c.lineWidth = 5;
  c.beginPath();
  c.arc(ox + 24, oy - 2, 12, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  // The can itself: brass body, darker base, bright stripe.
  const body = c.createLinearGradient(ox - 26, 0, ox + 26, 0);
  body.addColorStop(0, PALETTE.brassDark);
  body.addColorStop(0.5, PALETTE.brass);
  body.addColorStop(1, PALETTE.brassDark);
  c.fillStyle = body;
  box(c, ox - 26, oy - 22, 52, 44, 8);
  c.fill();
  c.fillStyle = 'rgba(255, 240, 200, 0.35)';
  c.fillRect(ox - 18, oy - 18, 6, 36);
  c.fillStyle = PALETTE.brassDark;
  c.fillRect(ox - 26, oy + 14, 52, 8);
}

// ---- the box of matches on the shelf, until Pip takes it ----
function paintMatches(c, world) {
  if (world.matchesTaken) return;
  const mx = 150;
  const my = 312;
  // Three matchsticks poking out of the box.
  for (let i = 0; i < 3; i += 1) {
    const sx = mx - 14 + i * 12;
    c.strokeStyle = '#d8c49a';
    c.lineWidth = 4;
    seg(c, sx, my + 2, sx + 2, my - 16);
    c.fillStyle = i === 1 ? PALETTE.pipCap : '#b3543f';
    disc(c, sx + 2, my - 18, 3.5);
    c.fill();
  }
  // The red box, labelled.
  c.fillStyle = '#a83a2e';
  box(c, mx - 24, my, 48, 32, 3);
  c.fill();
  c.fillStyle = '#e8e2d4';
  c.fillRect(mx - 24, my + 10, 48, 14);
  label(c, 'MATCHES', mx, my + 21, 'bold 9px ' + UI_FONT, '#a83a2e', 'center');
}

// ---- old Maren in her shawl, by the window ----
function paintMaren(c, world, t) {
  const mx = 1020;
  const breathe = Math.sin(t * 0.9) * 1.5;
  // Her cane, leaning at her side.
  c.strokeStyle = '#6b4a2e';
  c.lineWidth = 4;
  c.lineCap = 'round';
  seg(c, 1088, 428, 1092, 536);
  c.beginPath();
  c.arc(1088, 426, 6, Math.PI, Math.PI * 2);
  c.stroke();

  // Shawl dress: wide at the hem, narrow at the shoulders.
  c.fillStyle = PALETTE.marenShawl;
  shape(c, [
    [mx - 34, 372 + breathe * 0.4],
    [mx + 34, 372 + breathe * 0.4],
    [mx + 66, 536],
    [mx - 66, 536],
  ]);
  c.fill();
  // Folds in the shawl, darker lines down the dress.
  c.strokeStyle = PALETTE.marenShawlDark;
  c.lineWidth = 3;
  seg(c, mx - 22, 392, mx - 34, 530);
  seg(c, mx + 20, 392, mx + 30, 530);
  seg(c, mx - 2, 396, mx - 6, 532);
  // Her apron, pale against the shawl.
  c.fillStyle = '#ddd3bd';
  shape(c, [
    [mx - 22, 400],
    [mx + 22, 400],
    [mx + 30, 536],
    [mx - 30, 536],
  ]);
  c.fill();
  c.strokeStyle = 'rgba(94, 44, 72, 0.5)';
  c.lineWidth = 2;
  seg(c, mx, 404, mx, 532);

  // Head: grey hair in a bun, kind eyes, a smile.
  c.fillStyle = PALETTE.marenSkin;
  disc(c, mx, 344, 18);
  c.fill();
  c.fillStyle = PALETTE.marenHair;
  c.beginPath();
  c.arc(mx, 340, 18, Math.PI, Math.PI * 2);
  c.fill();
  disc(c, mx, 322, 9);
  c.fill();
  c.fillStyle = '#241a20';
  disc(c, mx - 7, 343, 2);
  c.fill();
  disc(c, mx + 7, 343, 2);
  c.fill();
  c.strokeStyle = '#7a3b2e';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(mx, 350, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.fillStyle = 'rgba(200, 110, 110, 0.45)';
  disc(c, mx - 12, 351, 3.5);
  c.fill();
  disc(c, mx + 12, 351, 3.5);
  c.fill();
}

// ---- Pip: red cap, teal coat, legs that swing while he walks ----
function paintPip(c, world) {
  const pip = world.pip;
  const x = pip.x;
  const feet = FLOOR_Y;
  const swing = pip.walking ? Math.sin(pip.walkPhase) * 7 : 0;
  const dir = pip.facing >= 0 ? 1 : -1;

  // Legs, swinging opposite each other mid-stride.
  c.fillStyle = '#22303a';
  c.fillRect(x - 9 + swing, feet - 24, 7, 24);
  c.fillRect(x + 2 - swing, feet - 24, 7, 24);
  // Boots.
  c.fillStyle = '#3a2a1a';
  c.fillRect(x - 11 + swing, feet - 6, 11, 6);
  c.fillRect(x + 2 - swing, feet - 6, 11, 6);

  // Coat, teal with a darker hem and a brass button.
  c.fillStyle = PALETTE.pipCoat;
  box(c, x - PIP.width / 2, feet - PIP.height + 22, PIP.width, 38, 9);
  c.fill();
  c.fillStyle = PALETTE.pipCoatDark;
  c.fillRect(x - PIP.width / 2, feet - 26, PIP.width, 6);
  c.fillStyle = PALETTE.brass;
  disc(c, x, feet - 44, 2.5);
  c.fill();
  // Arms at his sides, one carrying the satchel strap.
  c.fillStyle = PALETTE.pipCoatDark;
  c.fillRect(x - PIP.width / 2 - 4, feet - 52, 7, 26);
  c.fillRect(x + PIP.width / 2 - 3, feet - 52, 7, 26);

  // His little brown satchel, bouncing at his hip.
  const satchelX = x - dir * 22;
  c.fillStyle = '#6b4a2e';
  box(c, satchelX - 8, feet - 46, 16, 18, 3);
  c.fill();
  c.fillStyle = PALETTE.brass;
  c.fillRect(satchelX - 8, feet - 46, 16, 4);

  // Head, and the red cap pulled low over one eye.
  c.fillStyle = PALETTE.pipSkin;
  disc(c, x, feet - PIP.height + 8, 11);
  c.fill();
  c.fillStyle = '#241a20';
  disc(c, x + dir * 4 - 3, feet - PIP.height + 7, 1.6);
  c.fill();
  disc(c, x + dir * 4 + 4, feet - PIP.height + 7, 1.6);
  c.fill();
  c.fillStyle = PALETTE.pipCap;
  c.beginPath();
  c.arc(x, feet - PIP.height + 6, 11.5, Math.PI, Math.PI * 2);
  c.fill();
  c.fillRect(x - 12, feet - PIP.height + 4, 24, 4);
  c.fillRect(x + dir * 8 - 4, feet - PIP.height + 4, 12, 4);
}

// ---- the satchel strip: two slots, the hint line, the held-out item ----
function paintSatchel(c, world) {
  c.fillStyle = PALETTE.inventory;
  c.fillRect(0, 648, FIELD.width, 72);
  c.strokeStyle = PALETTE.slotEdge;
  c.lineWidth = 2;
  seg(c, 0, 648, FIELD.width, 648);
  label(c, 'SATCHEL', 25, 692, `bold 13px ${UI_FONT}`, PALETTE.muted);

  const slots = [
    { item: 'oil', x: 120 },
    { item: 'matches', x: 192 },
  ];
  for (const slot of slots) {
    const held = world.inventory.includes(slot.item);
    const picked = world.selected === slot.item;
    c.fillStyle = PALETTE.slot;
    box(c, slot.x, 660, 56, 56, 10);
    c.fill();
    c.strokeStyle = picked ? PALETTE.accent : PALETTE.slotEdge;
    c.lineWidth = picked ? 3 : 2;
    box(c, slot.x, 660, 56, 56, 10);
    c.stroke();
    if (!held) continue;
    if (slot.item === 'oil') {
      c.fillStyle = PALETTE.brass;
      box(c, slot.x + 14, 674, 26, 30, 5);
      c.fill();
      c.strokeStyle = PALETTE.brassDark;
      c.lineWidth = 4;
      seg(c, slot.x + 40, 680, slot.x + 48, 668);
    } else {
      for (let i = 0; i < 3; i += 1) {
        c.strokeStyle = '#d8c49a';
        c.lineWidth = 3;
        seg(c, slot.x + 18 + i * 9, 680, slot.x + 19 + i * 9, 670);
      }
      c.fillStyle = '#a83a2e';
      box(c, slot.x + 12, 680, 32, 24, 3);
      c.fill();
      label(c, 'MATCHES', slot.x + 28, 695, `bold 7px ${UI_FONT}`, '#e8e2d4', 'center');
    }
  }

  label(
    c,
    'Click a thing in the room to walk to it. Click an item in your satchel, then click something to use it.',
    640,
    692,
    `14px ${UI_FONT}`,
    PALETTE.muted,
    'center',
  );
}

// ---- the dialogue box: who speaks, and what they say ----
function paintDialogue(c, world) {
  const talk = world.dialogue;
  if (!talk) return;
  const px = 190;
  const py = 505;
  const pw = 900;
  const ph = 135;
  c.fillStyle = PALETTE.panel;
  c.globalAlpha = 0.97;
  box(c, px, py, pw, ph, 12);
  c.fill();
  c.globalAlpha = 1;
  c.strokeStyle = PALETTE.panelEdge;
  c.lineWidth = 2;
  box(c, px, py, pw, ph, 12);
  c.stroke();

  let textTop = py + 52;
  if (talk.speaker) {
    label(c, talk.speaker, px + 28, py + 30, `bold 15px ${UI_FONT}`, PALETTE.accent);
    textTop = py + 62;
  }
  c.font = `22px ${FONT}`;
  const rows = fold(c, talk.text, pw - 56);
  for (let i = 0; i < rows.length; i += 1) {
    label(c, rows[i], px + 28, textTop + i * 30, `22px ${FONT}`, PALETTE.text);
  }
  label(c, 'click to continue ▾', px + pw - 28, py + ph - 14, `13px ${UI_FONT}`, PALETTE.muted, 'right');
}

// ---- the hover ring and the label that names what the mouse is on ----
function paintHover(c, world, t) {
  if (!world.hover) return;
  const spot = HOTSPOTS.find((s) => s.id === world.hover);
  if (!spot) return;
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  c.save();
  c.globalAlpha = pulse;
  c.strokeStyle = PALETTE.accent;
  c.lineWidth = 3;
  c.setLineDash([9, 8]);
  if (spot.w !== undefined) {
    box(c, spot.x - spot.w / 2 - 12, spot.y - spot.h / 2 - 12, spot.w + 24, spot.h + 24, 14);
    c.stroke();
  } else {
    hoop(c, spot.x, spot.y, spot.r + 16);
  }
  c.restore();

  // A dark pill naming the hotspot, tucked beside the mouse.
  c.font = `14px ${UI_FONT}`;
  const tw = c.measureText(spot.label).width;
  const pillX = clampNum(world.mouse.x + 20, 8, FIELD.width - tw - 28);
  const pillY = clampNum(world.mouse.y + 10, 8, FIELD.height - 34);
  c.fillStyle = 'rgba(24, 16, 20, 0.92)';
  box(c, pillX, pillY, tw + 20, 26, 8);
  c.fill();
  label(c, spot.label, pillX + 10, pillY + 18, `14px ${UI_FONT}`, '#f5ead6');
}

// ---- the custom cursor: a glyph that says what the click will answer ----
function paintCursor(c, world) {
  if (!world.mouse.inside) return;
  const x = world.mouse.x;
  const y = world.mouse.y;
  const spot = world.hover ? HOTSPOTS.find((s) => s.id === world.hover) : null;
  c.save();
  c.translate(x, y);
  c.lineJoin = 'round';
  if (world.selected) {
    c.strokeStyle = PALETTE.accent;
    c.lineWidth = 2.5;
    hoop(c, 0, 0, 13);
    c.fillStyle = world.selected === 'oil' ? PALETTE.brass : '#a83a2e';
    if (world.selected === 'oil') {
      box(c, -5, -6, 10, 12, 2);
      c.fill();
    } else {
      box(c, -6, -5, 12, 10, 2);
      c.fill();
    }
  } else if (!spot || spot.kind === 'walk') {
    c.fillStyle = '#f5ead6';
    c.strokeStyle = '#241a20';
    c.lineWidth = 1.5;
    shape(c, [[0, 0], [0, 19], [5, 14], [9, 21], [11.5, 19], [7.5, 12], [13, 12]]);
    c.fill();
    c.stroke();
  } else if (spot.kind === 'look') {
    c.strokeStyle = '#f5ead6';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#f5ead6';
    disc(c, 0, 0, 3.5);
    c.fill();
  } else if (spot.kind === 'talk') {
    c.fillStyle = '#f5ead6';
    c.strokeStyle = '#241a20';
    c.lineWidth = 1.5;
    box(c, -11, -12, 22, 15, 6);
    c.fill();
    c.stroke();
    shape(c, [[-6, 3], [2, 3], [-2, 10]]);
    c.fill();
    c.fillStyle = '#241a20';
    disc(c, -5, -4.5, 1.6);
    c.fill();
    disc(c, 0, -4.5, 1.6);
    c.fill();
    disc(c, 5, -4.5, 1.6);
    c.fill();
  } else if (spot.kind === 'take') {
    c.fillStyle = '#f5ead6';
    c.strokeStyle = '#241a20';
    c.lineWidth = 1.5;
    disc(c, 0, 2, 8);
    c.fill();
    c.stroke();
    disc(c, -6, -5, 3);
    c.fill();
    disc(c, 0, -7, 3);
    c.fill();
    disc(c, 6, -5, 3);
    c.fill();
  } else {
    // use: a gold ring holding a drop of oil.
    c.strokeStyle = PALETTE.accent;
    c.lineWidth = 2.5;
    hoop(c, 0, 0, 11);
    c.fillStyle = PALETTE.accent;
    c.beginPath();
    c.moveTo(0, -8);
    c.bezierCurveTo(4.5, -1, 4.5, 4, 0, 5);
    c.bezierCurveTo(-4.5, 4, -4.5, -1, 0, -8);
    c.fill();
  }
  c.restore();
}

// ---- the title screen: the tale, the rules, and the invitation ----
function paintTitle(c, world, t) {
  c.fillStyle = 'rgba(20, 16, 23, 0.62)';
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  label(c, 'A TINY POINT-AND-CLICK TALE', 640, 160, `bold 20px ${UI_FONT}`, PALETTE.accent, 'center');
  label(c, 'The Keeper\u2019s Lamp', 640, 238, `64px ${FONT}`, PALETTE.text, 'center');
  label(c, 'Night has fallen, the great lamp is out, and three ships are waiting.', 640, 280, `italic 22px ${FONT}`, '#d8cbb8', 'center');
  const rules = [
    'Click a thing in the room \u2014 Pip walks over and answers it.',
    'Click Maren to talk, the oil can and matches to take them.',
    'Click an item in your satchel, then click the lamp to use it.',
  ];
  for (let i = 0; i < rules.length; i += 1) {
    label(c, rules[i], 640, 342 + i * 32, `17px ${UI_FONT}`, '#f5ead6', 'center');
  }
  c.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2.4);
  label(c, '\u2014 Click to begin \u2014', 640, 484, `bold 22px ${UI_FONT}`, PALETTE.accent, 'center');
  c.globalAlpha = 1;
}

// ---- the ending screen: the light is back, and the count of the deed ----
function paintEnding(c, world, t) {
  c.fillStyle = 'rgba(30, 20, 12, 0.55)';
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  label(c, 'The light is back.', 640, 256, `56px ${FONT}`, PALETTE.lampCore, 'center');
  label(c, 'Three ships dip their lanterns. Maren is already asleep in her chair, smiling.', 640, 312, `italic 22px ${FONT}`, PALETTE.text, 'center');
  const seconds = Math.round(world.endingAt || world.elapsed);
  label(c, `Lit in ${world.steps} moves \u00b7 ${seconds}s of play`, 640, 352, `18px ${UI_FONT}`, PALETTE.muted, 'center');
  c.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2.4);
  label(c, '\u2014 Click to play again \u2014', 640, 418, `bold 22px ${UI_FONT}`, PALETTE.accent, 'center');
  c.globalAlpha = 1;
}

// ---- the whole frame, in paint order: room, things, people, words ----
export function render(ctx, world, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  paintRoom(ctx, world, t);
  paintWindow(ctx, world, t);
  paintLamp(ctx, world, t);
  paintOilCan(ctx, world);
  paintMatches(ctx, world);
  paintMaren(ctx, world, t);
  paintPip(ctx, world);
  paintSatchel(ctx, world);
  if (world.screen === 'play') paintDialogue(ctx, world);
  if (world.screen === SCREEN_TITLE) paintTitle(ctx, world, t);
  if (world.screen === SCREEN_END) paintEnding(ctx, world, t);
  if (world.screen === 'play') paintHover(ctx, world, t);
  paintCursor(ctx, world);
}
