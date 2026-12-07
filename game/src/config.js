// The Keeper's Lamp — every tuning number, colour and hotspot in one place.
// The scene is a fixed 1280x720 logical room; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The line Pip's feet walk on, and the floor's top edge.
export const FLOOR_Y = 600;
export const FLOOR_TOP = 556;

export const PIP = {
  x: 640,
  speed: 260, // px per second
  height: 78,
  width: 34,
};

// Where Pip stands to use each hotspot.
export const STAND = {
  lamp: 452,
  oil: 500,
  matches: 235,
  maren: 895,
  window: 800,
};

// Clickable things in the room. Circles use r; Maren uses w/h (a rectangle).
export const HOTSPOTS = [
  { id: 'lamp', kind: 'use', x: 350, y: 392, r: 78, label: 'The great lamp' },
  { id: 'oil', kind: 'take', x: 566, y: 582, r: 50, label: 'Oil can' },
  { id: 'matches', kind: 'take', x: 150, y: 312, r: 50, label: 'Box of matches' },
  { id: 'maren', kind: 'talk', x: 1020, y: 428, w: 130, h: 216, label: 'Maren, the keeper' },
  { id: 'window', kind: 'look', x: 880, y: 238, r: 152, label: 'The round window' },
];

export const PALETTE = {
  wallTop: '#3a2b3d',
  wallBottom: '#6b4a3a',
  wainscot: '#4a3226',
  floor: '#5a3d28',
  floorDark: '#4a301f',
  floorLight: '#6e4a30',
  table: '#7a5230',
  tableDark: '#5f3d22',
  brass: '#c9973f',
  brassDark: '#8a6420',
  glassDark: '#2c3e50',
  lampGlow: '#ffb84d',
  lampCore: '#ffe9a8',
  skyTop: '#0d1b33',
  skyBottom: '#274b63',
  sea: '#14344a',
  moon: '#f4ead0',
  marenShawl: '#7a3b5e',
  marenShawlDark: '#5e2c48',
  marenSkin: '#e8b98d',
  marenHair: '#cfc8bd',
  pipCoat: '#2e6f73',
  pipCoatDark: '#21555a',
  pipSkin: '#f0c297',
  pipCap: '#b3543f',
  text: '#f5ead6',
  muted: '#c9b8a3',
  panel: '#241a20',
  panelEdge: '#8a6b4a',
  inventory: '#1d1418',
  slot: '#33241d',
  slotEdge: '#6b4a3a',
  accent: '#ffb84d',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
