// The Keeper's Lamp — the whole game as pure logic: no DOM, no canvas, so a
// test can play it in Node. The room is one painted scene; Pip walks to what
// you click, then the game answers at once.
//
// The story: night has fallen, the great lamp is out, and three ships wait
// beyond the breakwater. Old Maren cannot climb any more, so her apprentice
// Pip must light the lamp: oil first, then a flame. Maren remembers what
// Pip has done, and says so.
import { HOTSPOTS, PIP, STAND } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// Maren's lines. She remembers: what she says depends on what Pip has done.
export const LINES = {
  marenFirst:
    "Maren: “Pip! The great lamp went out an hour ago, and the ships are waiting out there in the dark. My knee won't let me climb — will you light it for me?”",
  marenHintNoOil:
    "Maren: “The oil can is by the table, and the matches are on the shelf. The lamp needs oil first, then a flame.”",
  marenHintOil:
    "Maren: “You've got the oil — good hands, Pip. The matches are on the shelf by the door.”",
  marenHintBoth:
    "Maren: “Oil and matches both! Oil the wick first, Pip — then give it a flame.”",
  marenHintOiled:
    "Maren: “The wick is oiled and glistening. Now a flame, Pip — the matches!”",
  marenLit:
    "Maren: “Look at that light, Pip. The ships are answering, one by one. You did it, my dear.”",
  oilTake: "Pip: “Got the oil can. Heavy — and full, thank goodness.”",
  matchesTake: "Pip: “Matches. Dry as a bone. One spark is all we need.”",
  lampLookDry:
    "The great lamp. Brass, glass, and a wick black with old smoke. It needs oil — and a flame.",
  lampLookOiled: 'The wick glistens with oil. It only needs a flame now.',
  lampOiled: 'Pip oils the wick. It drinks the oil greedily.',
  lampDryFlame: 'The wick is dry as bone. A flame would only smoke. It needs oil first.',
  lampAlreadyOiled: 'The wick is already oiled. It only needs a flame.',
  lampLit: 'The lamp catches — and the whole room turns to gold.',
  windowDark:
    'Three ships wait beyond the breakwater, their lanterns swinging. They are waiting for our light.',
  windowLit: 'The ships dip their lanterns, one by one. They see us.',
  oilOnMaren: "Maren: “Not on me, dear. The lamp!”",
  matchesOnMaren: "Maren: “Careful with those, Pip. Save the flame for the lamp.”",
  oilOnWindow: 'The glass is cold and dark. Oil belongs in the lamp.',
  matchesOnWindow: 'No flame catches on cold glass.',
  itemOnItem: 'Those two already get along fine in the satchel.',
  useOnFloor: 'Nothing to use that on here.',
};

/** A fresh game: title screen, Pip by the door, nothing yet done. */
export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    pip: { x: PIP.x, targetX: PIP.x, walking: false, facing: 1, walkPhase: 0 },
    met: false,
    oilTaken: false,
    matchesTaken: false,
    lampOiled: false,
    lampLit: false,
    inventory: [], // 'oil' and/or 'matches', in the order taken
    selected: null, // the inventory item held out to use, or null
    dialogue: null, // { speaker, text } shown in the dialogue box
    hover: null, // hotspot id under the mouse, or 'floor'
    mouse: { x: 640, y: 360, inside: false },
    steps: 0, // clicks that did something, shown on the ending screen
    litAt: 0, // seconds of play when the lamp was lit
    elapsed: 0,
    endingAt: 0, // seconds of play when the ending screen appeared
  };
}

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (spot.id === 'oil' && world.oilTaken) continue;
    if (spot.id === 'matches' && world.matchesTaken) continue;
    if (spot.w !== undefined) {
      if (Math.abs(x - spot.x) <= spot.w / 2 && Math.abs(y - spot.y) <= spot.h / 2) return spot;
    } else if ((x - spot.x) ** 2 + (y - spot.y) ** 2 <= spot.r ** 2) {
      return spot;
    }
  }
  return null;
}

function say(world, text, speaker = '') {
  world.dialogue = { speaker, text };
}

function takeItem(world, item) {
  if (item === 'oil') world.oilTaken = true;
  if (item === 'matches') world.matchesTaken = true;
  world.inventory.push(item);
  world.steps += 1;
}

function marenLine(world) {
  if (!world.met) return LINES.marenFirst;
  if (world.lampLit) return LINES.marenLit;
  if (world.lampOiled) return LINES.marenHintOiled;
  if (world.oilTaken && world.matchesTaken) return LINES.marenHintBoth;
  if (world.oilTaken) return LINES.marenHintOil;
  return LINES.marenHintNoOil;
}

/** What happens when Pip arrives at a hotspot (after walking there). */
function arrive(world, spot) {
  if (spot.id === 'maren') {
    world.met = true;
    world.steps += 1;
    say(world, marenLine(world), 'Maren');
    return;
  }
  if (spot.id === 'oil') {
    takeItem(world, 'oil');
    say(world, LINES.oilTake, 'Pip');
    return;
  }
  if (spot.id === 'matches') {
    takeItem(world, 'matches');
    say(world, LINES.matchesTake, 'Pip');
    return;
  }
  if (spot.id === 'window') {
    world.steps += 1;
    say(world, world.lampLit ? LINES.windowLit : LINES.windowDark, '');
    return;
  }
  if (spot.id === 'lamp') {
    if (world.selected === 'oil') {
      if (world.lampOiled) {
        say(world, LINES.lampAlreadyOiled, 'Pip');
      } else {
        world.lampOiled = true;
        world.steps += 1;
        say(world, LINES.lampOiled, 'Pip');
      }
      world.selected = null;
      return;
    }
    if (world.selected === 'matches') {
      if (!world.lampOiled) {
        say(world, LINES.lampDryFlame, 'Pip');
      } else {
        world.lampLit = true;
        world.litAt = world.elapsed;
        world.steps += 1;
        say(world, LINES.lampLit, '');
      }
      world.selected = null;
      return;
    }
    world.steps += 1;
    say(world, world.lampOiled ? LINES.lampLookOiled : LINES.lampLookDry, '');
  }
}

/** A click on an inventory slot: pick the item up, or put it back. */
export function clickInventory(world, item) {
  if (!world.inventory.includes(item)) return false;
  world.selected = world.selected === item ? null : item;
  world.dialogue = null;
  return true;
}

/**
 * A click in the room. Returns what the game will do: 'walk' (Pip sets off
 * and acts on arrival), 'talk'/'take'/'look' are the same walk with a
 * different arrival, 'select' when an inventory item was clicked, or
 * 'dismiss' when a dialogue line was showing and the click only clears it.
 * The lamp answers a held-out item at once when Pip is already beside it.
 */
export function clickAt(world, x, y) {
  if (world.screen !== SCREEN_PLAY) return 'ignore';
  if (world.dialogue) {
    world.dialogue = null;
    return 'dismiss';
  }
  const spot = hotspotAt(world, x, y);
  if (!spot) {
    // The floor: walk there. A held-out item finds nothing to answer.
    if (world.selected) say(world, LINES.useOnFloor, 'Pip');
    world.selected = null;
    world.pip.targetX = Math.max(60, Math.min(1220, x));
    world.pip.walking = true;
    return 'walk';
  }
  // Using a held-out item on the wrong thing gets a story answer, not silence.
  if (world.selected && spot.id !== 'lamp') {
    if (spot.id === 'maren') say(world, world.selected === 'oil' ? LINES.oilOnMaren : LINES.matchesOnMaren, 'Maren');
    else if (spot.id === 'window') say(world, world.selected === 'oil' ? LINES.oilOnWindow : LINES.matchesOnWindow, 'Pip');
    else say(world, LINES.itemOnItem, 'Pip');
    world.selected = null;
    return 'answer';
  }
  world.pip.targetX = STAND[spot.id];
  world.pip.walking = true;
  world.pending = spot;
  return 'walk';
}

/** Advance the world by `dt` seconds: Pip walks, then acts on arrival. */
export function step(world, dt) {
  world.elapsed += dt;
  const pip = world.pip;
  if (pip.walking) {
    const dx = pip.targetX - pip.x;
    const speed = PIP.speed * dt;
    if (Math.abs(dx) <= speed) {
      pip.x = pip.targetX;
      pip.walking = false;
      if (world.pending) {
        const spot = world.pending;
        world.pending = null;
        arrive(world, spot);
      }
    } else {
      pip.x += Math.sign(dx) * speed;
      pip.facing = Math.sign(dx);
      pip.walkPhase += dt * 9;
    }
  }
  // The lamp lit: a breath later, the ending screen. The ending replaces
  // the dialogue, so the panel does not show through it.
  if (world.lampLit && world.screen === SCREEN_PLAY && world.elapsed - world.litAt > 2.5) {
    world.screen = SCREEN_END;
    world.endingAt = world.elapsed;
    world.dialogue = null;
  }
}

/** Leave the title screen and start playing. */
export function begin(world) {
  world.screen = SCREEN_PLAY;
  world.elapsed = 0;
  say(world, 'Rain on the shutters. Somewhere out at sea, three ships wait for a light that went out.', '');
}

/** Back to the title screen, fresh. */
export function restart() {
  return createWorld();
}
