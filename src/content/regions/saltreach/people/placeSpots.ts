import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in Saltreach (POW-M8-06 part C1), in region tiles. `rect` is the
 * place; `slots` are open tiles in it or just before its door, nearest the front first, at least two
 * tiles apart. Port Brine's rects are the parts of its stamp (`PORT_BRINE_PARTS`) moved to the
 * stamp's origin, and a test holds them to that. Every slot is open ground in the baked map (a test
 * bakes it and checks).
 *
 * The origins below are the region spec's `AT` entries; a test holds them to it.
 */
export const ORIGIN = {
  portBrine: { x: 128, y: 96 },
  piers: { x: 224, y: 118 },
  tideShrine: { x: 192, y: 222 },
  gullrock: { x: 226, y: 34 },
  lampwick: { x: 200, y: 232 },
  brinefield: { x: 64, y: 98 },
} as const;

type O = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
type Slots = readonly (readonly [number, number])[];

/** A place from a rectangle and slots in a stamp's own tiles. */
const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] } satisfies Rect,
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const PB = ORIGIN.portBrine;

/** A Port Brine home: eight wide, five tall, its slots in front of the door. */
const home = (x: number, y: number): PlaceSpot =>
  spot(
    PB,
    [x, y, 8, 5],
    [
      [x + 4, y + 6],
      [x + 2, y + 6],
      [x + 6, y + 6],
      [x, y + 6],
    ],
  );

const HOMES: readonly (readonly [number, number])[] = [
  [4, 14],
  [32, 14],
  [54, 14],
  [66, 14],
  [78, 14],
  [4, 24],
  [14, 24],
  [24, 24],
  [34, 24],
  [54, 24],
  [4, 34],
  [14, 34],
];

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'portbrine.harbor_square': spot(
    PB,
    [50, 36, 29, 23],
    [
      [66, 40],
      [64, 40],
      [68, 40],
      [66, 42],
      [64, 42],
    ],
  ),
  'portbrine.bell_tower': spot(
    PB,
    [68, 26, 6, 10],
    [
      [70, 37],
      [68, 37],
      [72, 37],
      [74, 37],
      [72, 38],
    ],
  ),
  'portbrine.smithy': spot(
    PB,
    [4, 3, 10, 5],
    [
      [9, 9],
      [7, 9],
      [11, 9],
      [5, 9],
      [13, 9],
    ],
  ),
  'portbrine.shipwright': spot(
    PB,
    [16, 3, 12, 5],
    [
      [22, 9],
      [20, 9],
      [24, 9],
      [18, 9],
      [26, 9],
    ],
  ),
  'portbrine.sail_loft': spot(
    PB,
    [30, 3, 13, 5],
    [
      [36, 9],
      [34, 9],
      [38, 9],
      [32, 9],
      [40, 9],
    ],
  ),
  'portbrine.apothecary': spot(
    PB,
    [52, 3, 10, 5],
    [
      [58, 9],
      [56, 9],
      [60, 9],
      [54, 9],
      [62, 9],
    ],
  ),
  'portbrine.tinker_shed': spot(
    PB,
    [64, 3, 10, 5],
    [
      [70, 9],
      [68, 9],
      [72, 9],
      [66, 9],
      [74, 9],
    ],
  ),
  'portbrine.rune_house': spot(
    PB,
    [76, 3, 14, 5],
    [
      [80, 9],
      [84, 9],
      [86, 9],
      [78, 9],
      [88, 9],
    ],
  ),
  'portbrine.inn': spot(
    PB,
    [4, 52, 15, 5],
    [
      [13, 57],
      [11, 57],
      [15, 57],
      [17, 57],
      [8, 57],
    ],
  ),
  'portbrine.ledger_house': spot(
    PB,
    [56, 68, 12, 5],
    [
      [63, 73],
      [65, 73],
      [67, 73],
      [61, 74],
      [64, 75],
    ],
  ),
  'portbrine.market_hall': spot(
    PB,
    [20, 68, 26, 15],
    [
      [34, 78],
      [30, 78],
      [28, 79],
      [36, 79],
      [40, 79],
    ],
  ),
  'portbrine.quay': spot(
    PB,
    [84, 30, 10, 37],
    [
      [89, 40],
      [91, 40],
      [89, 42],
      [91, 42],
      [89, 44],
    ],
  ),
  'portbrine.guard_house': spot(
    PB,
    [2, 41, 10, 5],
    [
      [6, 47],
      [4, 47],
      [8, 47],
      [10, 47],
      [2, 47],
    ],
  ),
  'portbrine.rope_loft': spot(
    PB,
    [44, 8, 8, 3],
    [
      [46, 9],
      [48, 9],
      [50, 9],
      [44, 9],
      [47, 10],
    ],
  ),
  ...Object.fromEntries(HOMES.map(([x, y], k) => [`portbrine.home_${k + 1}`, home(x, y)] as const)),
  'piers.long_pier': spot(
    ORIGIN.piers,
    [0, 34, 31, 4],
    [
      [12, 35],
      [10, 35],
      [14, 35],
      [16, 36],
      [8, 36],
    ],
  ),
  'piers.quiet_hooks': spot(
    ORIGIN.piers,
    [18, 29, 12, 5],
    [
      [23, 34],
      [21, 34],
      [25, 34],
      [27, 34],
      [19, 34],
    ],
  ),
  'tideflats.shrine': spot(
    ORIGIN.tideShrine,
    [0, 0, 9, 7],
    [
      [4, 4],
      [2, 4],
      [6, 4],
      [2, 2],
      [6, 2],
    ],
  ),
  'gullrock.ledge': spot(
    ORIGIN.gullrock,
    [4, 12, 28, 4],
    [
      [8, 13],
      [10, 13],
      [12, 13],
      [20, 13],
      [22, 13],
    ],
  ),
  'gullrock.house_2': spot(
    ORIGIN.gullrock,
    [10, 5, 6, 5],
    [
      [13, 10],
      [11, 10],
      [15, 10],
      [12, 11],
      [14, 11],
    ],
  ),
  'lampwick.lighthouse': spot(
    ORIGIN.lampwick,
    [10, 12, 3, 6],
    [
      [11, 19],
      [9, 19],
      [13, 19],
      [11, 20],
    ],
  ),
  'lampwick.cottage': spot(
    ORIGIN.lampwick,
    [16, 10, 6, 5],
    [
      [18, 15],
      [16, 15],
      [20, 15],
      [17, 16],
      [19, 16],
    ],
  ),
  'brinefield.yard': spot(
    ORIGIN.brinefield,
    [16, 12, 14, 12],
    [
      [18, 14],
      [20, 14],
      [22, 14],
      [24, 14],
      [26, 14],
    ],
  ),
  'brinefield.farm_1': spot(
    ORIGIN.brinefield,
    [2, 4, 8, 5],
    [
      [5, 10],
      [3, 10],
      [7, 10],
      [9, 10],
      [4, 11],
    ],
  ),
  // The lost traveler's camp (POW-M8-10 part B), round the POI's tile (`poi.sr_lost_camp`).
  'saltreach.lost_camp': {
    rect: { x: 298, y: 213, w: 5, h: 5 },
    slots: [
      [298, 215],
      [302, 215],
      [300, 217],
    ],
  },
};
