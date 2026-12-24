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
  /** The Still (POW-M9-03 part A): a wrong pour's cloud, and how soon a tub that makes one refills. */
  brew: { cloudPct: 22, refillTicks: 240 },
  /** The Bog Court's mark: how long it sits before it bites, and what the bite takes of full Health. */
  mark: {
    ticks: 270,
    /** Handed on by a blow, it has less time left. */
    passedTicks: 150,
    avatarPct: 18,
    creaturePct: 45,
    bossPct: 7,
    /** How near a door made for the marked has to be, px. */
    gatePx: 30,
  },
  /** The Quiet Rows' rounds: what a walker sees ahead of it, px and the cosine of half its cone. */
  rounds: {
    sightPx: 92,
    /** In the dark, with no lantern on whoever is there. */
    darkPx: 30,
    cos256: 150,
    ticksPerTile: 16,
    /** Ticks it stands at each turn. */
    turnTicks: 14,
    /** How near an avatar must keep, px, to have watched a walker's whole round. */
    watchPx: 224,
  },
  /** The Sexton: what a blow from ahead does, percent, and the step behind it that puts it to rest. */
  sexton: {
    frontPct: 25,
    /** Faster by this percent of its pace with each phase. */
    phasePct: 30,
    follow: { skill: 'skill.stealth', points: 50, px: 40, ticks: 300 },
  },
} as const;
