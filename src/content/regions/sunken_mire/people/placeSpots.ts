import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in Sunken Mire (POW-M9-03 part B), in region tiles, as Ironvale's
 * are written. `rect` is the place; `slots` are open tiles in it or just before its door, nearest
 * the front first, at least two tiles apart. A building's rect is the house its stamp draws.
 *
 * The origins below are the region spec's `AT` entries; a test holds them to it.
 */
export const ORIGIN = {
  stiltwater: { x: 128, y: 128 },
  lowlight: { x: 258, y: 226 },
  peatcut: { x: 38, y: 164 },
  halfway: { x: 228, y: 292 },
  weir: { x: 160, y: 24 },
  lastPosts: { x: 34, y: 326 },
} as const;

type O = { x: number; y: number };
type Slots = readonly (readonly [number, number])[];

/** A place from a rectangle and slots in a stamp's own tiles. */
const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const ST = ORIGIN.stiltwater;
const LL = ORIGIN.lowlight;
const PC = ORIGIN.peatcut;
const HH = ORIGIN.halfway;
const WR = ORIGIN.weir;
const LP = ORIGIN.lastPosts;

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'stiltwater.lamp_deck': spot(
    ST,
    [30, 36, 36, 24],
    [
      [44, 45],
      [46, 45],
      [42, 45],
      [48, 45],
      [38, 45],
    ],
  ),
  'stiltwater.smithy': spot(
    ST,
    [36, 14, 9, 5],
    [
      [40, 20],
      [42, 20],
      [38, 20],
      [44, 20],
    ],
  ),
  'stiltwater.stilt_shop': spot(
    ST,
    [25, 14, 10, 5],
    [
      [29, 20],
      [31, 20],
      [27, 20],
      [33, 20],
    ],
  ),
  'stiltwater.tailor': spot(
    ST,
    [15, 14, 9, 5],
    [
      [19, 20],
      [21, 20],
      [17, 20],
      [23, 20],
    ],
  ),
  'stiltwater.rune_house': spot(
    ST,
    [5, 14, 9, 5],
    [
      [9, 20],
      [11, 20],
      [7, 20],
      [13, 20],
    ],
  ),
  'stiltwater.tinker': spot(
    ST,
    [7, 25, 9, 5],
    [
      [11, 31],
      [13, 31],
      [9, 31],
      [15, 31],
    ],
  ),
  'stiltwater.apothecary': spot(
    ST,
    [52, 13, 14, 6],
    [
      [58, 20],
      [60, 20],
      [56, 20],
      [64, 20],
    ],
  ),
  'stiltwater.healers_house': spot(
    ST,
    [78, 14, 11, 5],
    [
      [83, 20],
      [85, 20],
      [81, 20],
      [87, 20],
    ],
  ),
  'stiltwater.inn': spot(
    ST,
    [5, 63, 14, 5],
    [
      [11, 68],
      [13, 68],
      [9, 68],
      [15, 68],
      [7, 68],
      [17, 68],
    ],
  ),
  'stiltwater.petra_counter': spot(
    ST,
    [52, 64, 12, 5],
    [
      [56, 70],
      [58, 70],
      [61, 70],
      [54, 70],
    ],
  ),
  'stiltwater.punt_market': spot(
    ST,
    [66, 62, 24, 6],
    [
      [72, 69],
      [74, 69],
      [78, 69],
      [82, 69],
    ],
  ),
  'stiltwater.home_1': spot(
    ST,
    [10, 36, 7, 5],
    [
      [13, 42],
      [15, 42],
      [11, 42],
    ],
  ),
  'stiltwater.home_2': spot(
    ST,
    [19, 36, 7, 5],
    [
      [22, 42],
      [24, 42],
      [20, 42],
    ],
  ),
  'stiltwater.home_3': spot(
    ST,
    [10, 52, 7, 5],
    [
      [13, 58],
      [15, 58],
      [11, 58],
    ],
  ),
  'stiltwater.home_4': spot(
    ST,
    [19, 52, 7, 5],
    [
      [22, 58],
      [24, 58],
      [20, 58],
    ],
  ),
  'stiltwater.home_5': spot(
    ST,
    [71, 36, 7, 5],
    [
      [74, 42],
      [76, 42],
      [72, 42],
    ],
  ),
  'stiltwater.home_6': spot(
    ST,
    [80, 36, 7, 5],
    [
      [83, 42],
      [85, 42],
      [81, 42],
    ],
  ),
  'stiltwater.home_7': spot(
    ST,
    [71, 52, 7, 5],
    [
      [74, 58],
      [76, 58],
      [72, 58],
    ],
  ),
  'stiltwater.home_8': spot(
    ST,
    [80, 52, 7, 5],
    [
      [83, 58],
      [85, 58],
      [81, 58],
    ],
  ),
  'lowlight.boards': spot(
    LL,
    [0, 8, 28, 6],
    [
      [12, 11],
      [14, 11],
      [16, 11],
      [18, 11],
    ],
  ),
  'lowlight.jetty': spot(
    LL,
    [11, 14, 5, 8],
    [
      [14, 19],
      [12, 15],
      [13, 15],
      [12, 19],
    ],
  ),
  'lowlight.lamp_house': spot(
    LL,
    [3, 3, 7, 5],
    [
      [6, 9],
      [4, 9],
      [8, 9],
    ],
  ),
  'lowlight.eel_loft': spot(
    LL,
    [11, 3, 6, 5],
    [
      [13, 9],
      [15, 9],
      [11, 9],
    ],
  ),
  'lowlight.fishers_house': spot(
    LL,
    [18, 3, 7, 5],
    [
      [22, 8],
      [20, 8],
      [24, 8],
    ],
  ),
  'peatcut.stacks': spot(
    PC,
    [1, 13, 24, 10],
    [
      [6, 16],
      [10, 16],
      [14, 16],
      [18, 16],
    ],
  ),
  'peatcut.kiln': spot(
    PC,
    [3, 8, 7, 5],
    [
      [8, 10],
      [6, 10],
      [4, 10],
    ],
  ),
  'peatcut.warm_hut': spot(
    PC,
    [15, 3, 8, 5],
    [
      [18, 9],
      [20, 9],
      [16, 9],
      [22, 9],
    ],
  ),
  'halfway.hall': spot(
    HH,
    [4, 4, 13, 7],
    [
      [10, 12],
      [8, 12],
      [12, 12],
      [6, 12],
    ],
  ),
  'halfway.deck': spot(
    HH,
    [2, 11, 20, 5],
    [
      [8, 14],
      [10, 14],
      [12, 14],
      [6, 14],
    ],
  ),
  'weir.gatehouse': spot(
    WR,
    [8, 8, 12, 7],
    [
      [14, 17],
      [18, 17],
      [16, 17],
    ],
  ),
  'weir.steps': spot(
    WR,
    [12, 18, 16, 8],
    [
      [17, 20],
      [15, 20],
      [24, 20],
      [13, 20],
    ],
  ),
  'last_posts.hut': spot(
    LP,
    [20, 5, 7, 5],
    [
      [23, 11],
      [25, 11],
      [21, 11],
    ],
  ),
  'last_posts.planks': spot(
    LP,
    [17, 10, 11, 4],
    [
      [22, 13],
      [24, 13],
      [26, 13],
      [20, 13],
    ],
  ),
  // The lost traveler's camp, round the POI's tile (`poi.sm_lost_camp`).
  'sunken_mire.lost_camp': {
    rect: { x: 105, y: 263, w: 5, h: 5 },
    slots: [
      [105, 265],
      [109, 265],
      [107, 263],
    ],
  },
};
