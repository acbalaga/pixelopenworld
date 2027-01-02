/**
 * Taming, companions and mounts (POW-M6-06, design/05 Taming, design/13 section 5). Every number
 * is data. Speeds are sub-pixel units per sim tick like `balance/movement.ts` (640 is a walk).
 */
export const TAMING = {
  /** How far in front of the hand a creature may stand and be tried, px. */
  reachPx: 30,
  /**
   * The timing input. The sweep goes out and back over `sweepTicks`; a try lands when the press is
   * within `windowPct` of the middle, as a share of the sweep. The attempt lapses after `lapseTicks`.
   */
  sweep: { sweepTicks: 40, windowPct: 20, lapseTicks: 120 },
  /** Ticks a creature that got away keeps running and notices nothing. */
  fleeTicks: 180,
  /** Taming rank that unlocks Soft Voice (a failed try does not scare the creature off) and the crag hawk. */
  softVoiceRank: 15,
  /** Experience for a creature won over, and the lump for the first of its kind. */
  xp: { base: 100, firstTime: 90 },
  /** The ram's condition: Health at or under this share of its maximum. */
  weakenedPct: 50,
  /** The hare's condition looks back over the current in-game day (it resets at dawn). */
  /** The mother of a boarlet must be farther than this, px. */
  motherPx: 150,
  /** A young one at its den (the Fog Wolf pup, POW-M8-09 part C): within this of where it was born, px. */
  denPx: 64,
  /** The mole: found within `burrowPx` of its burrow at dawn, then fed this many times. */
  mole: { burrowPx: 48, feeds: 3 },
  /** The hawk: stand within this many tiles of a vista, in clear weather. */
  highSpotTiles: 7,
  /** Stable slots: the inn yard, and the homestead's stable once it is built (POW-M6-08). */
  stable: { inn: 4, homestead: 6 },
  /** Bond: hearts 1 to 5 after this many good days (a day the companion was out with you). */
  bondDays: [2, 5, 9, 14, 20] as readonly number[],
  nameMax: 12,
  /** Carry: extra Bag slots while the companion is out. */
  carrySlots: 8,
  /** Gather: chance (percent) of one more of what a node near the companion gives, and how near, px. */
  gather: { chancePct: 20, nearPx: 96, hearts3Pct: 30 },
  /** Sniff: how far it can point, px, and the most a day it may point in one area. */
  sniff: { rangePx: 150, perAreaPerDay: 1 },
  /** Fight. A Vanguard stands between, a Striker comes from the side (the same spots as a party). */
  fight: { reachPad: 4, swingGapTicks: 22, followPx: 22, catchUpPx: 220, fightPx: 120 },
  /** A downed companion gets up this long after the fight ends, with this share of its Health. */
  revive: { ticks: 90, pct: 50 },
  /** Health, Power and Defense of a companion as a share of the wild creature's, by bond hearts 0 to 5. */
  strengthPct: [60, 70, 80, 90, 100, 110] as readonly number[],
  /** A companion's competence for party scale (POW-M6-22), 0 to 1, by bond hearts 0 to 5. */
  competence: [0.2, 0.3, 0.45, 0.6, 0.8, 1] as readonly number[],
  /** A rider's feet hang this many px under the middle of the mount's picture. Looks only. */
  seatPx: 7,
  /**
   * Mounts. Speed is a share of walk speed (percent) by ground. Whatever the ground, the rider never
   * goes faster than `mountMaxSpeed`, so the loaded window (two chunks out) always leads the rider.
   */
  mountMaxSpeed: 1200,
  mount: {
    'creature.downs_ram': { meadow: 185, road: 190, woods: 85, other: 140 },
    'creature.moorhound': { meadow: 150, road: 150, woods: 150, moor: 185, other: 150 },
    // Regions 2 to 4 (POW-M8-09 part C). The deer is at home under trees, the goat and the ibex
    // on rock (`other`), the pony on the road. None tops 187, which is `mountMaxSpeed` at walk 640.
    'creature.moss_deer': { meadow: 160, road: 155, woods: 170, other: 130 },
    'creature.cliff_goat': { meadow: 140, road: 145, woods: 100, other: 160 },
    'creature.hill_pony': { meadow: 175, road: 185, woods: 95, other: 140 },
    'creature.fell_ibex': { meadow: 155, road: 160, woods: 110, other: 175 },
    // The Fen Ox is no racer on a road, but water does not slow it (`wades`, POW-M9-02).
    'creature.fen_ox': { meadow: 135, road: 140, woods: 120, other: 135 },
    // The Woolback is sure on snow and warm to sit on (POW-M9-04).
    'creature.woolback': { meadow: 145, road: 150, woods: 120, other: 160 },
    // The Saltback Camel carries its own shade, and sand is only ground to it (POW-M9-06).
    'creature.saltback_camel': { meadow: 150, road: 165, woods: 100, other: 170 },
    // The Skimmer swims in the air and leaps the drift's wider gaps, and the elk runs (POW-M9-08).
    'creature.skimmer': { meadow: 160, road: 165, woods: 120, other: 170 },
    'creature.thunder_elk': { meadow: 170, road: 180, woods: 130, other: 160 },
  } as Readonly<Record<string, Readonly<Record<string, number>>>>,
  /** A tile with this many blocked neighbours in its 5 x 5 square counts as woods. */
  woodsBlocked: 4,
  /** What a chunk takes to stream in at worst, ms, and chunks fetched at once (tech/04). */
  stream: { chunkMs: 250, inFlight: 4 },
} as const;
