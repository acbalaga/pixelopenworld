/**
 * Crafting tunables (POW-M3-07). Times are sim ticks (30 per second). Starting values: M3-12
 * tunes them.
 */
export const CRAFTING = {
  /** Most ingredients in one craft, counting each unit. */
  maxIngredients: 4,
  /**
   * A station makes things up to this many tiers above the land it stands in (POW-M9-23, owner
   * decision of 2026-12-26): Dawnmeadow's to tier 3, Whisperwood's to tier 4, and so on to the Crown,
   * which makes everything. The developer map has no limit.
   */
  reach: 2,
  reachAll: ['slice'] as readonly string[],
  /**
   * Quality score: `clamp(skillPts - parRank[tier], -parClamp, parClamp) * perPoint +
   * materialAvg * perMaterial + grade + roll(0..rollMax)`.
   */
  score: { parClamp: 15, perPoint: 2, perMaterial: 10, rollMax: 39 },
  /** Score needed for each quality. Masterwork is a manual craft only. */
  thresholds: { masterwork: 90, superior: 65, fine: 40 },
  /**
   * Making many at once (POW-M9-12). The step is played once and its grade counts for the whole
   * run. Every piece after the first takes `eachTicks`, about what a piece takes by hand, so a run
   * saves taps and not time, and stops at Superior: a Masterwork is made on purpose. Things with no
   * quality have no step at all.
   */
  batch: { max: 20, eachTicks: 80 },
  /**
   * The manual step: one of its own for every station (POW-M9-12). Times are ticks since the craft
   * began, places are on a 0 to 1000 scale. Each step ends in a grade from 0 to `grade`.
   */
  step: {
    grade: 30,
    /** Two taps nearer than this are one tap (a key and a button for the same press). */
    debounce: 3,
    /** A step waits this long for the press that starts it, and then ends. */
    wait: 240,
    /** One started and then left alone ends after this long. */
    idle: 120,
    /** Points for a stroke judged perfect or good. A step's grade is its share of all perfect. */
    points: { miss: 0, good: 1, perfect: 2 },
    /**
     * Anvil: a glow sits somewhere new for each blow and the hammer swings over the piece, there and
     * back, faster each time. A tap brings it down. `swing` is one way across, in ticks. A blow not
     * struck in `passes` crossings has gone cold.
     */
    strike: { lead: 10, swing: [30, 26, 22], passes: 2, rest: 8, perfect: 90, good: 190 },
    /**
     * Great hearth: each pump of the bellows adds `pump`, the fire falls by `fall` a tick, and the
     * steel wants the band. Judged from `from` to `window`, full marks at `full` percent of it.
     */
    bellows: {
      window: 110,
      from: 26,
      start: 300,
      pump: 160,
      fall: 11,
      center: 700,
      band: 150,
      full: 90,
    },
    /**
     * The Crown's forge: three heats of skysteel, each hotter to handle than the last. The steel cools
     * from white to black in `fall` ticks, slowly at first and then all at once, and a tap quenches
     * it. Every heat wants a color of its own, between `low` and `high`.
     */
    quench: { lead: 12, fall: [42, 36, 31], rest: 9, perfect: 90, good: 200, low: 260, high: 720 },
    /**
     * Workbench: the saw crosses the plank by itself, one way then the other. Hold through the
     * marked wood and let go at its end. Each cut is judged by how well the hold fits the mark:
     * the ticks they share over the ticks either covers, in percent.
     */
    saw: { lead: 12, stroke: [32, 30, 28], rest: 6, perfect: 78, good: 50 },
    /**
     * Tinker bench: parts pass over a socket, `dwell` ticks each. A tap drops the one that is there.
     * The first time the right part comes round is perfect, the second time good.
     */
    fit: { lead: 12, rounds: 3, dwell: 13, passes: 2, rest: 8, shapes: 4 },
    /**
     * Camp pot: every dish has its own beat, `unit` ticks to a count, so it can be learned. A tap
     * belongs to the nearest beat not yet judged. A tap that belongs to none costs `stray` of the
     * grade.
     */
    rhythm: { lead: 22, unit: 8, perfect: 2, good: 4, stray: 5, end: 8 },
    /**
     * Oven: hold to raise the heat (`perTick`), let go in the band. Every bake has its own band.
     * Full marks within `perfect` of the center, falling to `goodPoints` percent at `good`, and 0
     * beyond. Never pressing ends the step after `window` ticks, and a heat held at the top for
     * `overGrace` ticks is let go for you.
     */
    hold: {
      window: 100,
      perTick: 14,
      centers: [600, 680, 760],
      perfect: 50,
      good: 160,
      goodPoints: 35,
      overGrace: 8,
    },
    /**
     * Alchemy table: hold to raise the flame, let go to lower it, and keep it in a band that moves
     * twice as things go in. Every potion has its own three heats. Judged as the bellows is.
     */
    simmer: {
      window: 114,
      from: 24,
      start: 250,
      up: 22,
      down: 18,
      band: 150,
      /** Ticks at which the band starts to move, and how long it takes. */
      moves: [50, 82],
      slide: 12,
      full: 88,
    },
    /**
     * Loom: drag the needle along the stitch line. The grade is `grade * share inside the width *
     * coverage`, where coverage is how much of the line the inside samples reached. A thumb that
     * rushes it (under `minSamples` ticks) loses its share too. The step ends at the end of the line.
     */
    trace: { window: 130, width: 60, minSamples: 24, minCoverage: 90, atEnd: 970 },
    /**
     * Rune stone: join the rune's points in order, along its lines. A point joined out of turn is a
     * slip, which costs `slip` of the grade. Until the first press a light runs along the whole rune
     * in `show` ticks, rests for `rest` and runs again.
     */
    rune: { window: 170, show: 50, rest: 15, reach: 110, slip: 5 },
  },
  /** Enchanting: how many affixes a piece may carry for each Enchanting band reached (0, 15). */
  enchantSlots: { 0: 1, 15: 2 } as Readonly<Record<number, number>>,
  /** Affix strength by the quality of the enchant, percent of the affix's own mods. */
  affixStrengthPct: [100, 110, 125, 150] as readonly number[],
  /** Anvil repair restores this percent of an item's maximum durability. */
  repairPct: 40,
  /** The material one repair costs, by item tier. */
  repairMaterial: {
    1: 'item.copper_ingot',
    2: 'item.iron_ingot',
    3: 'item.cobalt_ingot',
    4: 'item.deepiron_ingot',
    5: 'item.bog_iron_ingot',
    6: 'item.froststeel_ingot',
    7: 'item.star_iron_ingot',
    8: 'item.skysteel_ingot',
  } as Readonly<Record<number, string>>,
  /**
   * What a failed craft left, by craft, until a try cost nothing (POW-M12-15). Old saves hold them, so
   * the save checks still know where they came from. A rune that did not take left dust until POW-M9-23.
   */
  failItem: {
    cooking: 'item.burnt_mess',
    smithing: 'item.slag',
    woodworking: 'item.wood_scraps',
    tailoring: 'item.rags',
    alchemy: 'item.sludge',
    enchanting: 'item.scrap',
    tinkering: 'item.scrap',
  } as Readonly<Record<string, string>>,
} as const;
