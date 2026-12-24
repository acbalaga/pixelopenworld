/** Sunken Mire's water in words (POW-M9-02). */
export const MIRE_STRINGS = {
  badWater: 'The water here is bad. It burns where it touches.',
  cleared: 'The green film breaks up. This pool stays clean for a day.',
  noBadWater: 'No bad water close enough to clear.',
  stiltsUp: 'You step up on the stilts. Use them again to step down.',
  stiltsDown: 'You step down off the stilts.',
  stiltsKnocked: 'The blow knocks you off your stilts.',
  diveBack: 'Out of breath. You come up where you went in.',
  // The dungeons (POW-M9-03 part A).
  mark: {
    set: 'A mark settles on you. It will bite when the ring runs out.',
    passed: 'The mark is on you now.',
    held: 'The totem takes the mark, and holds it.',
    bit: 'The mark bites, and is gone.',
    gave: 'The blow carries the mark across.',
  },
  following: 'It has not noticed you. Keep one step behind.',
  followed: 'It reaches its place, and stops there.',
  given: 'You leave the {item} there.',
  drank: 'It drinks from the open tap.',
} as const;
