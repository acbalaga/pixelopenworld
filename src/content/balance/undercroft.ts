/** The Undercroft (POW-M9-09, regions/09-the-undercroft): lamps, roots, rope, the shoal and what it is all worth. */

/** Fires and lights that go out, in ticks. */
export const UC_FLAME = {
  /** A bowl of oil in the Taproot's bed. */
  bowlTicks: 30 * 40,
  /** The shoal over the deep basin, on one handful of crumbs. */
  shoalTicks: 30 * 40,
  /** One of the Sleeper's own lamps. */
  sleeperTicks: 30 * 45,
} as const;

export const UNDERCROFT = {
  /** Things of the dark: they won't step into a lit ring, nor see whoever stands in one. */
  dark: [
    'creature.vault_shrieker',
    'creature.root_crawler',
    'creature.night_porter',
    'creature.rootlet',
    'creature.snuffer',
  ] as readonly string[],
  /** How fast one of them goes from a lamp lit on it, sub-pixels a tick. */
  flight: 320,
  /** Old Lanternjaw's light, percent of a walk: it can be walked against. */
  drawPct: 40,
  /** The Long Rope: how far it is thrown, px, its rest, in ticks, and the widest thing it will pull. */
  line: { px: 96, rest: 30 * 3, bodyW: 14 },
  /** A Snuffer's touch: ticks a hand light stays out. */
  snuffTicks: 30 * 5,
  /** The Cellar Lantern lights a lamp from this far, in tiles. */
  lanternReach: 7,
  /** A swing on a hook, and the rope's give before it slips. */
  rope: { giveTiles: 1.5, haulTicks: 4 },
  /** Whoever jumps off the Crown lands on the Halfway Houses with this much less, percent. */
  fallPct: 25,
  /**
   * Iron (the Lodestone Halls): what a worn thing is worth, and how hard a stone has whoever wears so much of
   * it, percent of a walk. From `flung` up it carries them over a drop.
   */
  iron: {
    two: /^item\.(cuirass|hauberk)_/,
    one: /^item\.(helm|coif|greaves|shield_(?!wood)|sword|cutlass|oathblade|maul_(?!oak)|spear_(?!ash)|harpoon|halberd|pike|lance|saber|scimitar|cestus|knuckle|spell_rod|band)/,
    pullPct: [0, 30, 55, 175, 190, 205, 220, 235],
    flung: 3,
    /** A block goes a tile in this many ticks. */
    slideTicks: 3,
  },
  /**
   * Sound (the Listening Dark): how far a thing is heard, in tiles, how long it shows the walls, in ticks, and how
   * long a Listener remembers where it was.
   */
  sound: {
    soft: 2.5,
    walk: 4.5,
    run: 8,
    blow: 9,
    note: 10,
    glass: 11,
    stepTicks: 11,
    chimeTicks: 30,
    showTicks: 45,
    minds: 75,
    loses: 45,
  },
  /** Weight (the Weighing Rooms): everybody, and each worth of iron armor on top. */
  weight: { you: 4, thinTicks: 14, thinPct: 8, draftPct: 180 },
  /** The Weigher hits as hard as you are heavy: percent for each of your weight. */
  weigherPct: 13,
  /** Same Again: how near another one has to be before either minds, px. */
  twoPx: 74,
  /** North turns one arrow, and then finds itself again. */
  northTicks: 30 * 10,
  /** The Listener's Bell: how far, px, for how long, and its rest, in ticks. */
  bell: { px: 260, ticks: 30 * 4, rest: 30 * 20 },
  /** Yesterday's Coat: how long ago yesterday was, in ticks, and the Health it leaves you, percent. */
  coat: { back: 90, hpPct: 35 },
  /** The Sleeper's Tune: how far, px, and how long ordinary creatures lie down for. */
  tune: { px: 110, ticks: 30 * 12 },
} as const;
