/** The Glass Desert's sun, storms, wells and moving city in words (POW-M9-06). */
export const DESERT_STRINGS = {
  half: 'The sun is getting to you. Stamina comes back slowly. Find some shade.',
  full: 'The heat is too much. Shade, a well or a Waystone will cool you.',
  eased: 'You can think again.',
  storm: 'A brown wall stands on the horizon, and it is getting taller. A sandstorm is coming.',
  charm: 'The camel bell in your bag rings by itself. A sandstorm is on its way.',
  moved: 'The caravan has packed up. Its smoke is over {well} now.',
  movedInside: 'The wagons rolled at dawn, and took you along. Mirage is at {well}.',
  wells: {
    south_well: 'South Well',
    west_well: 'West Well',
    old_gate_well: 'Old Gate Well',
  },
  drank: 'You drink. It is colder than it has any right to be.',
  filled: 'You drink, and fill your water skin.',
  skin: 'You drink from the skin. Drinks left: {n}.',
  skinEmpty: 'The water skin is empty. Any well will fill it.',
  skinNo: 'You are not thirsty.',
  shut: {
    ox: 'The ford is too soft for boots. An ox might manage it.',
    taming: 'The ox stops at the edge and will not be talked into it. Taming 50 would do it.',
    wet: 'The ford has come up with the rain. Try it on a dry day.',
    gale: 'It is a very long way down. Gale 50 would hold you up.',
    still: 'There is no wind to carry you. Come back when it snows.',
  },
  // Its dungeons (POW-M9-07 part A).
  slot: {
    put: '{item}: hung.',
    taken: '{item}: in your bag.',
    changed: '{item}: hung, in place of the other.',
    laid: 'You lay the plank.',
    lifted: 'You take the plank up.',
  },
  woke: 'They heard that.',
  wet: 'You are wet to the elbows.',
  turnedBack: 'It gets its own light back.',
  decree: {
    made: {
      roll: 'A new rule goes up: NO ROLLING.',
      run: 'A new rule goes up: NO RUNNING.',
      cast: 'A new rule goes up: NO TECHNIQUES.',
    },
    fined: 'That was against the rules.',
    lifted: 'The board comes down, and the rule with it.',
  },
  sandFall: { hit: 'The sand comes down on it.', miss: 'The sand comes down on nothing.' },
  drags: 'The floor starts to run.',
  basking: {
    down: 'It lies down in the light, and starts to mend.',
    up: 'The last lens cracks. It is not pleased to be woken.',
  },
} as const;
