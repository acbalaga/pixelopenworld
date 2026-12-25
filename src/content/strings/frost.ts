/** Frostspine's cold, walls, sleds and blizzards in words (POW-M9-04). */
export const FROST_STRINGS = {
  half: 'The cold is in your legs. Stamina comes back slowly. Find a fire.',
  full: 'You are freezing. A fire, a hut or a Waystone will warm you.',
  eased: 'The feeling comes back into your hands.',
  warmer: 'You hold the hand warmer until your fingers work again.',
  warmerNo: 'The hand warmer has to heat up again first.',
  slipped: 'Your grip goes. You slide back to the last ledge.',
  noSnow: 'The sled needs packed snow. Look for a marked run.',
  spill: 'You hit a rock and roll in the snow.',
  run: '{run}: {time}.',
  best: '{run}: {time}. Your best.',
  bell: 'A bell rings, a long way off. A blizzard is coming.',
  charm: 'The small bell in your bag rings by itself. A blizzard is on its way.',
  // The dungeons (POW-M9-05 part A).
  dug: 'You dig it out, a little at a time. Nothing falls.',
  roofFell: 'The roof comes down!',
  flame: {
    taken: 'You carry the flame.',
    given: 'The flame catches.',
    out: 'The flame goes out.',
  },
  keepStill: 'You settle, and keep still.',
  shattered: {
    apart: 'It comes apart! The pieces make for home.',
    whole: 'The pieces find each other, and it is mended a little.',
    melted: 'No piece is left. It comes together badly, and reels.',
  },
  doused: 'A fire goes out.',
  bossCrash: 'He hits the pillar, and staggers.',
  nightWatch: {
    begun: 'All five are burning. Keep them so till dawn.',
    dark: 'One of the fires is out.',
    lost: 'The watch is broken for tonight.',
    kept: 'Dawn. It lifts its head, and waits.',
    skill: 'You do not know fires well enough to keep five all night.',
  },
} as const;
