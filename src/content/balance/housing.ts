/**
 * Housing tunables (POW-M6-13, design/05 Housing, design/13 sections 1 and 6). The price is a
 * planning decision, not a tuning knob: a test pins it, and `reports/housing-pricing.md` shows what
 * it means in play.
 */
export const HOUSING = {
  /** Coin for a house plot, and the Renown in Dawnmeadow it needs. One house per player, kept forever. */
  price: 10_000,
  renown: 20,
  region: 'dawnmeadow',
  /** Coin to go up to the inn room. It is not your home, so each way in from the yard costs this. */
  innFee: 1,
  /** House plots in Hearthford. */
  plots: 2,
  /** Interior floor tiles across and down (POW-M7-19: 8 by 6 felt cramped at G7a). */
  interior: { w: 9, h: 7 },
  /**
   * The wagon in the caravan (POW-M9-07 part B, regions/07-glass-desert): in place of a house plot, a
   * second home beside the one in Hearthford, bought once and kept for good. About twenty five of the
   * region's requests pay for it.
   */
  wagon: {
    price: 20_000,
    renown: 20,
    region: 'glass_desert',
    /** The inn room's floor: it is a wagon. */
    interior: { w: 6, h: 5 },
  },
  /** Rested from a bed in your own house lasts this percent longer than at the inn. */
  ownBedRestedPct: 25,
  /** More, by bed, on top of `ownBedRestedPct` (percent of a night's Rested). */
  bedRestedPct: { straw_bed: 0, oak_bed: 10, quilted_bed: 20, four_poster: 35 } as Readonly<
    Record<string, number>
  >,
  /** A lit fireplace in the room you sleep in adds this percent of a night's Rested (`cozyRested`). */
  cozyRestedPct: 15,
  /** A planted pot grows one tier 1 herb in this many in-game days. */
  potHerbDays: 3,
  /** Visitors: a Traveler at Friend or better calls about once an in-game week while you are at home. */
  visit: {
    everyDays: 7,
    /** Real minutes a visit lasts. */
    minutes: 4,
    /** Lines a visitor says, and the most pieces they name in one visit. */
    lines: [1, 3] as readonly [number, number],
  },
} as const;

/** The kinds of thing a homestead holds (POW-M6-08). Each carries a facility tag for M7 Routines. */
export type HomeKind = 'plot' | 'pen' | 'workshop' | 'store' | 'stable' | 'waystone';

/** The facility tags M7 Routines will target. */
export type Facility = 'plot' | 'pen' | 'workshop' | 'store' | 'stable';

/** What a build or an upgrade costs: coin (a sink in the ledger) and materials. */
export interface HomeCost {
  coin: number;
  items: Readonly<Record<string, number>>;
}

const cost = (coin: number, items: Record<string, number> = {}): HomeCost => ({ coin, items });

/**
 * The homestead (POW-M6-08, design/05 Housing 3). Land outside town, for a player who has settled
 * the Hedge Warden by any route. Structures stand on a tile grid inside `site`. Tier 1 is the cost
 * to build; tiers 2 and 3 are the upgrades. Tiers change what a structure gives only where the
 * `tier*` tables below say so: plots (the soil they can reach), the storehouse (slots) and the
 * stable (companion slots). The pens, the workshop and the Waystone keep one set of rules at every
 * tier and take the cost as the price of their looks.
 */
export const HOMESTEAD = {
  region: 'dawnmeadow',
  /** The land, in region tiles: 2 x 2 chunks east of the Millbrook cart road, clear of every place of interest. */
  site: { x: 282, y: 154, w: 64, h: 64 },
  /** The journal flag the Hedge Warden sets when it is settled, by a fight or by any other route. */
  bossFlag: 'cleared:boss.hedge_warden',
  /** The most soil a plot can reach, by tier. Tier 3 matches the Millbrook field. */
  tierSoilMax: [3, 3, 4] as readonly number[],
  /** Slots the storehouse adds to the 40 of the chest, by tier. */
  tierStoreSlots: [20, 40, 60] as readonly number[],
  /** Companion slots the stable gives, by tier (the most is `TAMING.stable.homestead`). */
  tierStableSlots: [2, 4, 6] as readonly number[],
  /** Where the Waystone stands: a fixed tile, one of the stones the travel map knows. */
  waystoneAt: { x: 284, y: 156 },
  /** The stations a workshop can hold, two in all. */
  stations: [
    'fixture.workbench',
    'fixture.anvil',
    'fixture.oven',
    'fixture.loom',
    'fixture.alchemy_table',
    'fixture.tinker_bench',
  ] as readonly string[],
  /** Size on the grid in tiles (width, height), how many of it may stand, and the facility tag. */
  kinds: {
    plot: {
      facility: 'plot',
      w: 2,
      h: 3,
      max: 24,
      tiers: [
        cost(60, { 'item.oak_plank': 2 }),
        cost(150, { 'item.oak_plank': 4, 'item.clay': 4 }),
        cost(400, { 'item.iron_ingot': 2, 'item.clay': 8 }),
      ],
    },
    pen: {
      facility: 'pen',
      w: 7,
      h: 6,
      max: 4,
      tiers: [
        cost(240, { 'item.oak_plank': 8 }),
        cost(520, { 'item.oak_plank': 12, 'item.leather': 2 }),
        cost(1100, { 'item.iron_ingot': 4, 'item.leather': 4 }),
      ],
    },
    workshop: {
      facility: 'workshop',
      w: 2,
      h: 2,
      max: 2,
      tiers: [
        cost(500, { 'item.oak_plank': 10, 'item.iron_ingot': 4 }),
        cost(1200, { 'item.iron_ingot': 8, 'item.quartz': 2 }),
        cost(2600, { 'item.iron_ingot': 12, 'item.quartz': 4 }),
      ],
    },
    store: {
      facility: 'store',
      w: 2,
      h: 2,
      max: 1,
      tiers: [
        cost(320, { 'item.oak_plank': 12 }),
        cost(800, { 'item.oak_plank': 12, 'item.iron_ingot': 4 }),
        cost(1700, { 'item.iron_ingot': 10, 'item.leather': 6 }),
      ],
    },
    stable: {
      facility: 'stable',
      w: 4,
      h: 3,
      max: 1,
      tiers: [
        cost(450, { 'item.oak_plank': 10, 'item.leather': 4 }),
        cost(1000, { 'item.oak_plank': 12, 'item.leather': 6 }),
        cost(2100, { 'item.iron_ingot': 6, 'item.leather': 10 }),
      ],
    },
    waystone: {
      facility: 'store',
      w: 1,
      h: 1,
      max: 1,
      tiers: [
        cost(600, { 'item.quartz': 4, 'item.rune_dust': 4 }),
        cost(1400, { 'item.quartz': 6, 'item.rune_dust': 8 }),
        cost(3000, { 'item.quartz': 10, 'item.rune_dust': 12 }),
      ],
    },
  } as Readonly<
    Record<HomeKind, { facility: Facility; w: number; h: number; max: number; tiers: HomeCost[] }>
  >,
  /** The most structures in all: a bound the integrity rules check. */
  maxBuilt: 24 + 4 + 2 + 1 + 1 + 1,
} as const;

/**
 * A claimed outpost (POW-M11-06B, design/17): the homestead's structures, rules and costs on one cleared
 * chunk of the Unwritten. The claim's own coin is spent for good; what is built comes back.
 */
export const OUTPOST = {
  /** Coin for a claim, by how many are held already: so three at a time. */
  claim: [5_000, 10_000, 20_000] as readonly number[],
  /** How many of each kind stand on one. */
  most: { plot: 8, pen: 1, workshop: 1, store: 1, stable: 0, waystone: 0 } as Readonly<
    Record<HomeKind, number>
  >,
  /** Tiles at the edge of the chunk that stay as the land made them. */
  margin: 3,
} as const;

/** What of a storehouse is in the way, px: two tiles wide and the depth of its wall, its door in the middle. */
export const STORE_BODY = { box: [28, 18], half: true } as const;

/** The kinds in list order. */
export const HOME_KINDS: readonly HomeKind[] = [
  'plot',
  'pen',
  'workshop',
  'store',
  'stable',
  'waystone',
];
