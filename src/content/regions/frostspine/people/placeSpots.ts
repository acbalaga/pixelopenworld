import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in Frostspine (POW-M9-05 part B), in region tiles, as Sunken Mire's
 * are written. `rect` is the place; `slots` are open tiles in it or just before its door, nearest the
 * front first, at least two tiles apart. A building's rect is the house its stamp draws.
 *
 * The origins below are the region spec's `AT` entries; a test holds them to it.
 */
export const ORIGIN = {
  highhearth: { x: 160, y: 160 },
  snowline: { x: 98, y: 322 },
  baseCamp: { x: 162, y: 292 },
  bellCourt: { x: 322, y: 163 },
  blueStair: { x: 70, y: 230 },
  pilgrims: { x: 2, y: 164 },
} as const;

type O = { x: number; y: number };
type Slots = readonly (readonly [number, number])[];

/** A place from a rectangle and slots in a stamp's own tiles. */
const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const HH = ORIGIN.highhearth;
const SL = ORIGIN.snowline;
const BC = ORIGIN.baseCamp;
const BL = ORIGIN.bellCourt;
const GL = ORIGIN.blueStair;
const PG = ORIGIN.pilgrims;

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'highhearth.hearth_court': spot(
    HH,
    [30, 34, 36, 26],
    [
      [50, 43],
      [46, 45],
      [48, 48],
      [52, 48],
      [44, 48],
      [46, 41],
    ],
  ),
  'highhearth.smithy': spot(
    HH,
    [52, 16, 11, 6],
    [
      [58, 23],
      [60, 23],
      [55, 23],
      [62, 23],
    ],
  ),
  'highhearth.sled_shop': spot(
    HH,
    [65, 16, 10, 6],
    [
      [69, 23],
      [71, 23],
      [73, 23],
      [67, 23],
    ],
  ),
  'highhearth.tailor': spot(
    HH,
    [77, 16, 9, 6],
    [
      [81, 23],
      [83, 23],
      [79, 23],
    ],
  ),
  'highhearth.tinker': spot(
    HH,
    [52, 27, 9, 5],
    [
      [56, 33],
      [58, 33],
      [60, 33],
    ],
  ),
  'highhearth.apothecary': spot(
    HH,
    [77, 28, 11, 5],
    [
      [82, 33],
      [84, 33],
      [80, 34],
    ],
  ),
  'highhearth.rune_house': spot(
    HH,
    [4, 15, 8, 6],
    [
      [7, 22],
      [9, 22],
      [6, 23],
    ],
  ),
  'highhearth.bell_tower': spot(
    HH,
    [21, 17, 3, 1],
    [
      [22, 18],
      [24, 18],
      [20, 18],
    ],
  ),
  'highhearth.cloister_walk': spot(
    HH,
    [46, 26, 4, 8],
    [
      [47, 28],
      [49, 30],
      [47, 32],
    ],
  ),
  'highhearth.guesthouse': spot(
    HH,
    [76, 67, 14, 5],
    [
      [82, 72],
      [84, 72],
      [80, 72],
      [86, 72],
      [78, 72],
      [88, 72],
    ],
  ),
  'highhearth.signe_counter': spot(
    HH,
    [30, 63, 12, 6],
    [
      [35, 69],
      [37, 69],
      [33, 69],
      [39, 69],
    ],
  ),
  'highhearth.pilgrim_market': spot(
    HH,
    [5, 63, 24, 6],
    [
      [16, 66],
      [18, 66],
      [20, 66],
      [22, 67],
      [14, 67],
    ],
  ),
  'snowline.pens': spot(
    SL,
    [19, 9, 8, 9],
    [
      [23, 12],
      [25, 13],
      [21, 14],
      [22, 16],
    ],
  ),
  'snowline.fire': spot(
    SL,
    [7, 7, 8, 6],
    [
      [13, 10],
      [9, 10],
      [11, 11],
      [13, 8],
    ],
  ),
  'snowline.herders_tent': spot(
    SL,
    [10, 3, 2, 2],
    [
      [11, 5],
      [9, 5],
      [10, 7],
    ],
  ),
  'snowline.second_tent': spot(
    SL,
    [16, 4, 2, 2],
    [
      [17, 6],
      [15, 6],
      [17, 8],
    ],
  ),
  'base_camp.hall': spot(
    BC,
    [2, 2, 14, 6],
    [
      [8, 8],
      [10, 8],
      [6, 8],
      [12, 8],
      [4, 8],
    ],
  ),
  'base_camp.flagpole': spot(
    BC,
    [12, 10, 10, 8],
    [
      [13, 13],
      [17, 12],
      [15, 15],
      [13, 16],
    ],
  ),
  'base_camp.guides_tent': spot(
    BC,
    [23, 5, 2, 2],
    [
      [24, 7],
      [22, 7],
      [23, 9],
    ],
  ),
  'bell_court.hall': spot(
    BL,
    [7, 3, 14, 6],
    [
      [13, 9],
      [15, 9],
      [11, 9],
      [17, 9],
      [9, 9],
    ],
  ),
  'bell_court.yard': spot(
    BL,
    [12, 12, 12, 9],
    [
      [16, 15],
      [18, 17],
      [20, 15],
      [14, 17],
      [21, 18],
    ],
  ),
  'glacier.front': spot(
    GL,
    [0, 6, 20, 8],
    [
      [9, 9],
      [11, 9],
      [7, 10],
      [13, 10],
    ],
  ),
  'pass.gate': spot(
    PG,
    [6, 8, 16, 8],
    [
      [12, 10],
      [14, 11],
      [10, 11],
      [16, 12],
    ],
  ),
  'highhearth.home_1': spot(
    HH,
    [6, 36, 7, 5],
    [
      [8, 41],
      [10, 41],
      [9, 43],
    ],
  ),
  'highhearth.home_2': spot(
    HH,
    [16, 36, 7, 5],
    [
      [18, 41],
      [20, 41],
      [19, 43],
    ],
  ),
  'highhearth.home_3': spot(
    HH,
    [6, 53, 7, 5],
    [
      [9, 58],
      [11, 58],
      [8, 59],
    ],
  ),
  'highhearth.home_4': spot(
    HH,
    [16, 53, 7, 5],
    [
      [19, 58],
      [21, 58],
      [18, 59],
    ],
  ),
  'highhearth.home_5': spot(
    HH,
    [71, 37, 7, 5],
    [
      [73, 42],
      [75, 42],
      [74, 44],
    ],
  ),
  'highhearth.home_6': spot(
    HH,
    [80, 37, 7, 5],
    [
      [82, 42],
      [84, 42],
      [83, 44],
    ],
  ),
  'highhearth.home_7': spot(
    HH,
    [80, 53, 7, 5],
    [
      [83, 58],
      [85, 58],
      [82, 59],
    ],
  ),
  // The lost Traveler's camp, round `poi.fs_lost_camp`.
  'frostspine.lost_camp': {
    rect: { x: 278, y: 322, w: 9, h: 7 },
    slots: [
      [282, 326],
      [280, 326],
      [284, 326],
    ],
  },
};
