// The Keeper's Lamp — mouse and keyboard: hover a hotspot and the cursor
// says what the click will answer; click and Pip walks there and acts.
// Inventory slots are HTML-free: they live on the canvas, so clicks on them
// are tested here against their rectangles.
import { FIELD, HOTSPOTS } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, begin, clickAt, clickInventory, hotspotAt, restart } from './world.js';

const SLOT_Y = 660;
const SLOT_SIZE = 56;

/** Canvas logical coordinates from a pointer event. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inventorySlotAt(x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_SIZE) return null;
  if (x >= 120 && x < 120 + SLOT_SIZE) return 'oil';
  if (x >= 192 && x < 192 + SLOT_SIZE) return 'matches';
  return null;
}

/** Wire a canvas to a world. `sfx` plays sounds; `onRestart` rebuilds state. */
export function attachInput(canvas, world, sfx) {
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(canvas, event);
    world.mouse.x = point.x;
    world.mouse.y = point.y;
    world.mouse.inside = true;
    if (world.screen === SCREEN_PLAY) {
      const spot = hotspotAt(world, point.x, point.y);
      world.hover = spot ? spot.id : inventorySlotAt(point.x, point.y) ? 'inventory' : 'floor';
    }
  });
  canvas.addEventListener('pointerleave', () => {
    world.mouse.inside = false;
    world.hover = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(canvas, event);
    if (world.screen === SCREEN_TITLE) {
      begin(world);
      sfx('begin');
      return;
    }
    if (world.screen === SCREEN_END) {
      const fresh = restart();
      Object.assign(world, fresh);
      sfx('begin');
      return;
    }
    const slot = inventorySlotAt(point.x, point.y);
    if (slot) {
      if (clickInventory(world, slot)) sfx('select');
      return;
    }
    const result = clickAt(world, point.x, point.y);
    if (result === 'walk' || result === 'dismiss' || result === 'answer') sfx('click');
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (world.screen === SCREEN_TITLE) {
        begin(world);
        sfx('begin');
      } else if (world.screen === SCREEN_END) {
        Object.assign(world, restart());
        sfx('begin');
      } else if (world.dialogue) {
        world.dialogue = null;
        sfx('click');
      }
    }
    if (event.key === 'Escape') world.selected = null;
  });
  canvas.tabIndex = 0;
}

export { HOTSPOTS };
