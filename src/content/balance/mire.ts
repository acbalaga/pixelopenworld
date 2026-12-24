/**
 * Sunken Mire's three water rules (POW-M9-02, regions/05-sunken-mire section 3). Times are sim ticks
 * at 30 Hz unless a name says minutes, and distances are tiles or percents.
 */
export const MIRE = {
  wade: {
    /** Walking speed in knee-deep water, percent of walk. There is no sprinting in it. */
    speedPct: 65,
    /** How much farther a creature that stands in water notices someone wading, percent. */
    noticePct: 170,
    /** Ticks between two ripples while wading. */
    rippleEvery: 10,
  },
  stilts: {
    /** Speed on stilts, percent of walk, in water and on land. */
    speedPct: 100,
    landPct: 80,
  },
  bad: {
    /** Ticks between two doses while standing in bad water, and how long a dose lasts. */
    every: 30,
    statusTicks: 120,
    /** What each dose takes besides, percent of full Health: twenty seconds is close to too long. */
    dosePct: 4,
    /** How long an antidote holds bad water off, by item, once drunk. */
    antidote: { 'item.antidote': 30 * 30, 'item.antidote_5': 30 * 120 } as Readonly<
      Record<string, number>
    >,
    /** The cleanser: how near the water it is thrown from, how wide it clears, and for how long. */
    reach: 2,
    clearRadius: 7,
    clearMinutes: 48,
    /** Pools kept clear at once; the oldest fills again first. */
    clearMax: 12,
  },
  dive: {
    /** How much faster than a surface swim a dive goes, percent. */
    speedPct: 150,
    /** How much more Stamina it takes, percent more. */
    drainPct: 0,
    /** Ticks between two breaths of bubbles. */
    bubbleEvery: 9,
  },
} as const;
