/**
 * The quiet oddities (POW-M10-06, design/08-lore-SPOILERS "Clue families"). Every one of them has a plain
 * reading, and none is announced, marked or explained. Tunables and tables only.
 */
export const ODD = {
  /** The one who is always there, and where at dusk. */
  mira: { slot: 0, place: 'piers.long_pier', region: 'saltreach', seenTiles: 7, days: 2 },
  /** Travelers who come on at the same minute every day (minutes past midnight, and how long for). */
  clock: { slots: [7, 13, 19], start: 19 * 60 + 4, len: 95, days: 2 },
  /** A short stop when "maintenance" begins: how long everyone stands, and how near counts as seen. */
  still: { ticks: 5 * 30, seenTiles: 10, few: 2 },
  /** In-game days before a close friend tells their story again. */
  storyAgainDays: 10,
  /** Chance that a chip nobody could know to say is among the ones offered to a friend. */
  oldChip: 0.03,
  /** Chance that a close friend's story is a new one, once they are being kept. */
  newStory: 0.5,
  /** Days for a hub to go quiet once it has been asked for, and to fill again. */
  restDays: 5,
  returnDays: 1,
} as const;

/** What those who come on by the clock say first, once a week, and on what day (0 is Sunday). */
export const CLOCK_LINES: Readonly<Record<number, { weekday: number; text: string }>> = {
  7: { weekday: 2, text: 'ok i have exactly until dinner. who needs anything' },
  19: { weekday: 4, text: 'made it. the bus was late again' },
  13: { weekday: 1, text: 'evening all. is the anniversary thing still on for this week?' },
};
