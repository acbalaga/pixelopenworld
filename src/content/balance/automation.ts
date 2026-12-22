/**
 * Automation tunables (POW-M7-02 onward, design/06). Every Wave B number lives here. Where a value
 * was computed from the M7-13 report (`reports/sim-bot.md`, "Manual rates"), the comment names the
 * line it came from.
 */
export const AUTOMATION = {
  /**
   * Mastery tiers (design/06). The tier of a skill is the last row whose `from` its points reach.
   * `rate` and `xp` are percent of the player's measured manual rate and manual XP; `cap` is the
   * best quality a Routine can make (1 Fine, 2 Superior).
   */
  tiers: [
    { from: 15, rate: 40, xp: 15, cap: 1 },
    { from: 30, rate: 50, xp: 20, cap: 1 },
    { from: 50, rate: 60, xp: 25, cap: 2 },
  ] as readonly { from: number; rate: number; xp: number; cap: 1 | 2 }[],
  /** The most an Expert Routine can reach with worker upgrades, percent of manual. */
  expertMaxRate: 80,
  /**
   * The measured manual rate. A window is 5 real minutes of sim ticks (30 a second). The rate is the
   * mean of the best `best` of the last `keep` windows that hold at least `minUnits` units.
   */
  rate: { windowTicks: 9000, keep: 12, best: 3, minUnits: 3 },
  /** Output rate points a worker upgrade level adds, at Expert only (M7-03). */
  upgradeRatePct: 10,
  /** A Routine's quality rolls this many tiers under the player's typical result. */
  qualityDrop: 1,
  /** The last results the typical quality is the median of. */
  qualityKeep: 20,
  /** A claimed gathering site (M7-04): what a claim costs and how much its crate holds. */
  claim: { price: 400, renown: 15, crateSlots: 20 },
  /**
   * Ironvale's shafts (POW-M8-08 part C1): Ironvale Renown, and a one-time price by how many levels
   * the shaft has. A shaft's crate is a claim crate. Its ore comes at each vein's own Routine rate,
   * and a deeper ore needs the Mining tier its vein asks.
   */
  shaftClaim: {
    renown: 20,
    priceByLevels: { 2: 900, 3: 1200 } as Readonly<Record<number, number>>,
  },
  /** Plots one hand tends (M7-04). From the M7-13 farm loop: 4 plots at 40% is 1.6, so 2 (the floor of 2). */
  farm: { plotsPerWorker: 2 },
  /** Offline accumulation cap in real hours: base, a tier 2 store, a tier 3 store (M7-07). */
  offline: { capHours: [8, 10, 12] },
  /** The welcome-back panel shows after this many minutes away. */
  welcome: { minMinutes: 10 },
  /**
   * What the integrity validator allows (M7-08). Rates are units per 1000 hours: twice the M7-13 bot
   * rate at 30 points (reports/manual-rates.json: mine 166.91, oak 147.96, herb 208.91, fishing 77.91,
   * farm 4.99, pens 4.58, flatbread 1109.59, stall 86.25 per hour). A key not listed uses its family.
   */
  integrity: {
    margin: 0.1,
    /** The most units one recipe batch can hold, for crafts that make several. */
    unitQty: 10,
    rateCeiling: {
      // The recorded smith, carpenter and cook session logged 384 an hour against the bot's 148, so
      // twice the bot rate flags honest play. Gathering is bounded by 800 an hour (Design Query).
      gather: 800_000,
      // Farm and pens: the bot kept 4 plots and a pen, but a homestead holds up to 39 plots and 8
      // pens, harvested in one window. The ceiling is that many units in one 5 minute window.
      farm: 1_700_000,
      pens: 1_000_000,
      craft: 2_219_180,
      sell: 172_500,
    } as Readonly<Record<string, number>>,
  },
  /** Ticks between online steps of a Routine: once a second. */
  stepTicks: 30,
  /** Online play is full efficiency, in per mille. Offline efficiency is M7-07. */
  onlinePermille: 1000,
  /** Ticks per hour, for rates kept per 1000 hours. */
  hourTicks: 108_000,
  /**
   * Tactics (POW-M7-05, design/06): a short rule list that fights for the avatar, worse than a
   * competent player by design. Ranks are skill points.
   */
  tactics: {
    /** Rule slots: `base`, +1 at each rank of the best arms or magic skill, +1 at each Leadership rank. */
    slots: { base: 3, arms: [15, 30, 50, 75], leadership: [15, 30, 50], max: 10 },
    /** The rank of any arms or magic skill (or Taming) that opens the later conditions. */
    unlockRank: 15,
    /** Ticks a creature is read late: `max(minTicks, baseTicks - floor(evasion / perRanks))`. */
    reaction: { baseTicks: 9, perRanks: 10, minTicks: 3 },
    /** Tiles that count as near for `telegraphNear` and `foesNear`. */
    nearTiles: 5,
    /** No rule fires with a boss this many tiles away or nearer. */
    bossTiles: 8,
    /** How long `backOff` moves away: 1 s. */
    backOffTicks: 30,
    /** After the player's own input, assist waits this long with no input before it fights again. */
    assistResumeTicks: 60,
    /** The most rules a set can hold, ELSE aside. */
    maxRules: 10,
  },
  /**
   * Patrol (POW-M7-06, design/06): the avatar fights a cleared zone's critters and commons for
   * coin and materials, with no risk and only common loot.
   */
  patrol: {
    /** Patrol stops when Health stays under this percent for `lowTicks` after the set's own eating. */
    stopHpPct: 25,
    lowTicks: 90,
    /** Only drops with at least this chance roll on a Patrol kill. */
    commonChancePct: 15,
    /** Kills by hand of every creature on the zone's roster before it can be patrolled. */
    handKills: 10,
    /** An elite, miniboss or boss this many tiles away or nearer stops Patrol. */
    threatTiles: 8,
    /** How far Patrol looks for its next creature, and for drops to pick up, in tiles. */
    searchTiles: 24,
    pickupTiles: 6,
    /** Most tiles one path search may open. */
    pathBudget: 1500,
    /** Offline Patrol works at the base Routine efficiency, per mille. Worker upgrades do not apply. */
    offlinePermille: 500,
    /**
     * Mean over the Dawnmeadow zones of what a Patrol kill costs online beyond the duel time to
     * kill: walking to the next creature, picking up, eating, and open-ground fights going worse
     * than a duel. Measured by `npm run fight-sim -- --patrol` on the baked map
     * (reports/patrol-rates.json keeps each zone's). A zone with no measurement uses it.
     */
    walkSeconds: 12.5,
  },
} as const;

/** Tick counts a rate or a span is divided by: 1000 hours of sim ticks. */
export const KILOHOUR_TICKS = AUTOMATION.hourTicks * 1000;

/** Workers (POW-M7-03). */
export const WORKERS = {
  /** Worker slots: one at the start, one for a homestead store at tier 2, one at Renown 30. */
  slots: { base: 1, storeTier: 2, renown: 30, region: 'dawnmeadow', max: 8 },
  /** Renown in Dawnmeadow a hand needs before Edda will hire one. */
  hireRenown: 10,
  /** A hand's wage per in-game day, paid ahead up to this many days (the clerk's rule). */
  wage: { hand: 20, daysAhead: 7 },
  /** A golem burns 1 coal per this many in-game hours of work. */
  golem: { fuelHours: 2, fuelItem: 'item.coal', tinkering: 15 },
  /**
   * The parts a golem is joined from, one each, at the tinker bench with Tinkering 15. Each part is
   * its own recipe (6 iron ingots, 2 quartz and 1 copper ingot between them).
   */
  golemParts: ['item.golem_frame', 'item.golem_limbs', 'item.golem_core'],
  /** Upgrade levels 0 to 2: offline efficiency in per mille, and the costs of each step. */
  upgrade: {
    efficiency: [500, 625, 750],
    hand: [300, 900],
    golem: [4, 10],
    companion: [10, 30],
  },
} as const;
