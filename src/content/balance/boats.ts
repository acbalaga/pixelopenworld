/**
 * Boat tunables (POW-M8-05 part B, regions/03-saltreach section 4). Speeds are sub-pixel units a
 * tick at 30 Hz, like `MOVEMENT`. The top speed of every tier stays at or under
 * `TAMING.mountMaxSpeed`, so the streaming lead that holds for a rider holds for a boat.
 */
/** The journal flag a built boat leaves, `boat.built.<tier>`. Requests read it (POW-M8-06 part C2b). */
export const BOAT_BUILT_FLAG = 'boat.built';

export type BoatTierId = 'skiff' | 'sloop' | 'cutter';

/** Where a tier may sail: coastal water only, open sea, or open sea in a storm (part C zones). */
export type SailRange = 'coastal' | 'open' | 'storm';

type Ing = readonly [item: string, qty: number];

export interface BoatBalance {
  id: BoatTierId;
  name: string;
  /** Top speed, sub-pixels per tick. Walk is 640. */
  topSpeed: number;
  /**
   * Ticks from rest to top speed, and from top speed to rest. A boat glides, so a stop or a turn
   * back takes `coastTicks`: that is its turn rate.
   */
  accelTicks: number;
  coastTicks: number;
  /** Hull points. Hits land here, not on the player. */
  hull: number;
  /** Slots in the hold. */
  hold: number;
  /** Where it may sail. */
  range: SailRange;
  /** Woodworking points to build it. */
  rank: number;
  build: readonly Ing[];
  /** Materials to repair a holed hull at the dry dock. Restores the full hull. */
  repair: readonly Ing[];
}

export const BOATS_BALANCE: Readonly<Record<BoatTierId, BoatBalance>> = {
  skiff: {
    id: 'skiff',
    name: 'Skiff',
    topSpeed: 760,
    accelTicks: 24,
    coastTicks: 30,
    hull: 40,
    hold: 0,
    range: 'coastal',
    rank: 15,
    build: [
      ['item.oak_plank', 12],
      ['item.pitch', 2],
      ['item.rope', 4],
      ['item.sail_canvas', 1],
    ],
    repair: [
      ['item.oak_plank', 4],
      ['item.pitch', 1],
    ],
  },
  sloop: {
    id: 'sloop',
    name: 'Sloop',
    topSpeed: 940,
    accelTicks: 30,
    coastTicks: 40,
    hull: 80,
    hold: 12,
    range: 'open',
    rank: 30,
    build: [
      ['item.ash_plank', 14],
      ['item.tarred_plank', 6],
      ['item.pitch', 4],
      ['item.rope', 8],
      ['item.sail_canvas', 3],
    ],
    repair: [
      ['item.tarred_plank', 4],
      ['item.pitch', 2],
      ['item.rope', 2],
    ],
  },
  cutter: {
    id: 'cutter',
    name: 'Cutter',
    topSpeed: 1150,
    accelTicks: 36,
    coastTicks: 48,
    hull: 140,
    hold: 20,
    range: 'storm',
    rank: 45,
    build: [
      ['item.ash_plank', 20],
      ['item.tarred_plank', 12],
      ['item.pitch', 8],
      ['item.rope', 14],
      ['item.sail_canvas', 6],
    ],
    repair: [
      ['item.tarred_plank', 8],
      ['item.pitch', 4],
      ['item.rope', 4],
    ],
  },
};

export const BOAT_TIERS: readonly BoatTierId[] = ['skiff', 'sloop', 'cutter'];

export const BOAT_RULES = {
  /** How far from a dock or landing site, in tiles, a player may board or leave. */
  reachTiles: 3,
  /**
   * How far from the site, in tiles, the berth (the water the boat floats in) is searched. Port
   * Brine's main dock stands at the root of a pier that runs 16 tiles out, so the berth is the pier
   * head; the landings have the sea within three.
   */
  berthSearch: 20,
  /** Water of fewer tiles than this is a pool the tide left, and no berth while the sea is in reach. */
  openWater: 400,
  /** Woodworking XP for building and repairing, by tier index (balance only: the skill table pays it). */
  buildXp: [20, 45, 80],
} as const;

/** How far behind its middle a boat's wake starts, px: just past the stern of its drawing. */
export const WAKE_ASTERN: Readonly<Record<BoatTierId, number>> = {
  skiff: 18,
  sloop: 23,
  cutter: 29,
};
