// The Keeper's Lamp — boot and game loop. The canvas is the fixed 1280x720
// room; CSS scales it to the window. `?shot=start|play|lit|end&seed=N`
// stages a screenshot scene on a fixed clock and sets window.__shotReady,
// which the screenshot tool waits for. `?seed=N` reseeds nothing the player
// sees (the room's art is fixed); it exists so the shot URLs match the
// starter's shape.
import { FIELD } from './config.js';
import { SCREEN_PLAY, createWorld, step } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const world = createWorld();

let fixedT = null;
if (shotName) {
  const staged = stageShot(shotName, world);
  fixedT = staged.t;
}

let lastItems = 0;
let lastLit = false;
function sfx(name) {
  if (shotName) return; // screenshots stay silent
  playSound(name);
}

attachInput(canvas, world, sfx);

function announce() {
  const line = world.dialogue ? world.dialogue.text : '';
  status.textContent = line;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = fixedT ?? now / 1000;
  if (world.screen === SCREEN_PLAY && !shotName) step(world, dt);
  // Sounds on the changes the player caused.
  if (world.inventory.length > lastItems) {
    lastItems = world.inventory.length;
    sfx('take');
  }
  if (world.lampLit && !lastLit) {
    lastLit = true;
    sfx('lit');
  }
  render(ctx, world, t);
  announce();
  if (shotName) {
    window.__shotReady = true;
    return;
  }
  requestAnimationFrame(frame);
}

// The room paints once even before the first frame, so a screenshot never
// catches a blank canvas.
render(ctx, world, fixedT ?? 0);
requestAnimationFrame(frame);
