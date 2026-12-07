// The story: Miso the cat, one stopped grandfather clock, five to midnight.
// State flags drive both the painting (scene.js) and what each hotspot does.
// interact() returns the dialogue lines to show; effects are applied to state.
export function createStory() {
  return {
    drawerOpen: false,
    hasKey: false,
    caseOpen: false,
    hasOil: false,
    oiled: false,
    won: false,
    clockMinutes: 11 * 60 + 55, // five to twelve
    pendulumAngle: 0,
    selected: null, // 'key' | 'oil' | null
    moves: 0,
  };
}

// Hotspots in paint order of importance: the pendulum is checked before the
// clock case it sits inside. walkX is where Miso stands to use it.
export const HOTSPOTS = [
  { id: 'pendulum', label: 'Pendulum', x: 862, y: 430, w: 126, h: 200, walkX: 925 },
  { id: 'oilcan', label: 'Oil can', x: 630, y: 112, w: 84, h: 92, walkX: 665 },
  { id: 'drawer', label: 'Workbench drawer', x: 112, y: 458, w: 256, h: 108, walkX: 238 },
  { id: 'clock', label: 'Grandfather clock', x: 818, y: 76, w: 216, h: 590, walkX: 925 },
  { id: 'window', label: 'Window', x: 74, y: 66, w: 244, h: 316, walkX: 196 },
  { id: 'rug', label: 'Rug', x: 420, y: 618, w: 400, h: 66, walkX: 620 },
];

export function hotspotAt(state, px, py) {
  for (const spot of HOTSPOTS) {
    if (spot.id === 'oilcan' && state.hasOil) continue;
    if (spot.id === 'pendulum' && !state.caseOpen) continue;
    if (px >= spot.x && px <= spot.x + spot.w && py >= spot.y && py <= spot.y + spot.h) return spot;
  }
  return null;
}

export const INTRO = [
  'Mrrp. The big clock stopped at five to twelve.',
  'No midnight chime, and the mice throw a party. Not on my watch.',
];

export function objective(state) {
  if (state.won) return 'Midnight! The clock sings again.';
  if (state.oiled) return 'Goal: push the pendulum';
  if (state.caseOpen && state.hasOil) return 'Goal: oil the gears';
  if (state.caseOpen) return 'Goal: find oil for the gears';
  if (state.hasKey) return 'Goal: unlock the clock case';
  return 'Goal: restart the big clock before midnight';
}

export function hint(state) {
  if (state.won) return 'All done. Time for a nap on my rug.';
  if (state.oiled) return 'Everything is ready. One good push on the pendulum.';
  if (state.caseOpen && state.hasOil) return 'Select the oil can in my pocket, then click the gears.';
  if (state.caseOpen) return 'Dry gears. The oil can lives on the shelf, up high.';
  if (state.hasKey) return 'The brass key fits the clock case. Click the clock.';
  if (state.drawerOpen) return 'The key is right there in the drawer. Click it.';
  return 'Useful things hide in drawers. Start with the workbench.';
}

// Use a hotspot. `item` is the selected inventory item, if any.
// Returns { lines, sound } — sound names a little WebAudio cue in main.js.
export function interact(state, id, item) {
  state.moves += 1;
  const say = (lines, sound = 'click') => ({ lines: Array.isArray(lines) ? lines : [lines], sound });

  if (state.won && id !== 'rug') {
    return say('Tick, tock. Music. My work here is done.', 'purr');
  }

  switch (id) {
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        state.hasKey = true;
        return say([
          'The workbench drawer. Everything useful ends up in here.',
          'A brass key! Shiny. Mine now. Well — borrowed.',
        ], 'key');
      }
      return say('Empty now. Just dust and one brave spider.');
    }
    case 'oilcan': {
      if (!state.hasOil) {
        state.hasOil = true;
        return say('The oil can. Heavy. Smells like rainy pennies.', 'pickup');
      }
      return say('Already in my pocket. Somehow.');
    }
    case 'clock': {
      if (!state.caseOpen) {
        if (item === 'oil') return say('Oil on a locked door? The door is not thirsty. The gears inside are.');
        if (state.hasKey) {
          state.caseOpen = true;
          state.selected = null;
          return say([
            'Click! The case swings open.',
            'Oh. The gears look thirsty. Dry as old toast.',
          ], 'unlock');
        }
        return say('Locked tight. The keyhole is exactly key-shaped. Somewhere there is a key with my name on it.');
      }
      if (!state.oiled) {
        if (item === 'oil' || state.hasOil) {
          state.oiled = true;
          state.selected = null;
          return say([
            'One drop... two drops... The gears gleam.',
            'Now the pendulum just needs a push.',
          ], 'oil');
        }
        return say('Dry gears, sad gears. They need oil before they will turn. The shelf, perhaps.');
      }
      return say('Oiled and ready. The pendulum is waiting for its push.');
    }
    case 'pendulum': {
      if (!state.oiled) {
        return say('I could push it, but dry gears would only squeak. Oil first, heroics second.');
      }
      state.won = true;
      return say([
        'One... good... push!',
        'Tick! Tock! Midnight — the clock sings again!',
        'No party for the mice tonight. Miso saves the hour.',
      ], 'chime');
    }
    case 'window':
      return say(state.won
        ? 'Midnight over the rooftops. All is well.'
        : 'Five to twelve, and the moon is watching. No pressure.');
    case 'rug':
      return say(state.won
        ? 'My rug. Earned. Nap time.'
        : 'My rug. I nap here between emergencies. This counts as an emergency.');
    default:
      return say('Hmm.');
  }
}

export function wrongItemLine(item) {
  return item === 'key'
    ? 'The key opens one thing in this room, and that is not it.'
    : 'Oil goes on gears, not on furniture. Usually.';
}
