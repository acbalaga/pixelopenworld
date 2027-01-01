/**
 * Husbandry (POW-M6-03, design/05 Farming and husbandry, design/13 section 3). Every number a pen,
 * an animal or the pen lease reads. Animals live on the world clock: a pen is settled one in-game
 * day at a time, so an offline gap and tick-by-tick stepping give the same pen.
 */
export const HUSBANDRY = {
  /** Pen slots at the reeve's field, and the most animals one pen holds. */
  pens: 2,
  /** The homestead's pens (POW-M6-08) follow the reeve's two in the list: the same rules, no lease. */
  homestead: { first: 2, count: 4 },
  /** The pens of claimed outposts (POW-M11-06B): one to a claim, after the homestead's. */
  outpost: { first: 6, perClaim: 1, count: 3 },
  perPen: 4,
  /** The pen lease, per pen per in-game week, paid ahead. An expired lease pauses the pen. */
  lease: { weekly: 15, weekDays: 7, maxWeeks: 4 },
  /** Kinds of animal kept at once, by the band 0 passive (design/11). */
  kinds: 2,
  /** Husbandry points for the Gentle Hand passive (band 15): mood decays half as fast. */
  gentleHandAt: 15,
  /** Days of feed and water a trough holds, per animal in the pen (at least one animal's worth). */
  troughDays: 7,
  /** Mood 0 to 100. */
  mood: {
    start: 50,
    max: 100,
    /** Neglect never takes mood below this, online or away (13 section 3: the offline floor). */
    floor: 30,
    /** At and above this mood an animal gives its whole good (`moodFactor` 1). */
    full: 60,
    /** Each in-game day: fed, not fed, and the slow fall without attention. */
    fedDay: 3,
    unfedDay: 10,
    decay: 4,
    /** Once a day each: petting and brushing an animal, cleaning its pen. */
    pet: 8,
    brush: 5,
    clean: 4,
  },
  /** The share of a whole good at mood 0, in percent (`moodFactor` 0.5). */
  moodFactorFloorPct: 50,
  /** Bond: hearts 1 to 5 after this many good days (fed, mood at `full` or more). */
  bondDays: [3, 7, 12, 18, 25] as readonly number[],
  /** Hearts from which the bond bonus of 13 section 3 applies. */
  bonusHearts: 3,
  /** Progress to one good. A day adds `unit * moodFactor / everyDays`, so whole numbers add up exactly. */
  unit: 1000,
  /** Goods waiting in the pen per animal before it stops making more (never lost, just not made). */
  readyDays: 7,
  /** Manure from cleaning a pen with animals in it, once a day. */
  manurePerClean: 1,
  /** Tend XP: per tend (feed, pet, brush, collect), and the first time with each kind. */
  xp: { base: 25, firstTime: 100 },
  /** Most tend events a second, for the XP ceiling: one command each. */
  tendsPerSecond: 2,
  /** Longest animal name, in characters. */
  nameMax: 12,
} as const;
