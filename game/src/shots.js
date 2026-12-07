// The screenshot scenes behind ?shot=start|play|lit|end. Each one plays the
// real rules forward from a fresh world with a fixed script of clicks, so the
// frame is what a short game really looks like — and the same seed always
// gives the same frame. `t` is the fixed clock the scene is painted at.
import { begin, clickAt, clickInventory, step } from './world.js';
import { FLOOR_Y } from './config.js';

const STEP = 1 / 60;

function run(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) step(world, STEP);
}

function click(world, x, y) {
  clickAt(world, x, y);
  // Walk there and let the arrival happen: step until Pip stops, not a
  // fixed handful of steps, or the click never lands.
  for (let i = 0; i < 600 && world.pip.walking; i += 1) step(world, STEP);
}

/** Walk Pip to a spot where the dialogue box does not hide him. */
function standAside(world, x) {
  world.dialogue = null; // a showing line would eat the click as a dismiss
  clickAt(world, x, FLOOR_Y);
  for (let i = 0; i < 600 && world.pip.walking; i += 1) step(world, STEP);
}

/** Set `world` to the named scene and return the fixed clock for its paint. */
export function stageShot(name, world) {
  if (name === 'play') {
    begin(world);
    world.dialogue = null;
    click(world, 1020, 428); // talk to Maren
    world.dialogue = null;
    click(world, 566, 582); // take the oil
    world.dialogue = null;
    click(world, 150, 312); // take the matches
    world.dialogue = null;
    standAside(world, 120); // where the dialogue box does not hide him
    // Hover the lamp so its label and the use-cursor show.
    world.mouse = { x: 350, y: 392, inside: true };
    world.hover = 'lamp';
    // Maren's line about having both, as if she just answered.
    world.dialogue = {
      speaker: 'Maren',
      text: '“Oil and matches both! Oil the wick first, Pip — then give it a flame.”',
    };
    return { t: 3.2 };
  }
  if (name === 'lit') {
    begin(world);
    world.dialogue = null;
    click(world, 566, 582); // oil
    world.dialogue = null;
    click(world, 150, 312); // matches
    world.dialogue = null;
    clickInventory(world, 'oil');
    click(world, 350, 392); // oil the lamp
    world.dialogue = null;
    clickInventory(world, 'matches');
    click(world, 350, 392); // light it
    run(world, 1.2);
    standAside(world, 120); // where the dialogue box does not hide him
    world.dialogue = {
      speaker: 'Maren',
      text: '“Look at that light, Pip. The ships are answering, one by one.”',
    };
    world.mouse = { x: 880, y: 238, inside: true };
    world.hover = 'window';
    return { t: 4.6 };
  }
  if (name === 'end') {
    begin(world);
    world.dialogue = null;
    click(world, 566, 582);
    world.dialogue = null;
    click(world, 150, 312);
    world.dialogue = null;
    clickInventory(world, 'oil');
    click(world, 350, 392);
    world.dialogue = null;
    clickInventory(world, 'matches');
    click(world, 350, 392);
    run(world, 3.0); // the ending screen appears at 2.5s
    world.mouse = { x: 640, y: 420, inside: true };
    world.hover = null;
    return { t: 6.0 };
  }
  // start: the title screen over the painted room.
  run(world, 2.0);
  world.mouse = { x: 640, y: 486, inside: true };
  world.hover = null;
  return { t: 2.0 };
}
