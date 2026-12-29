import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in Ironvale (POW-M8-08 part C1), in region tiles. `rect` is the
 * place; `slots` are open tiles in it or just before its door, nearest the front first, at least two
 * tiles apart. A building's rect is the house its stamp draws (`house` in the stamp files), and its
 * slots stand a tile below its door row. The pony pens have no stamp: they are the open fell beside
 * the road up to Oathhold's west gate, and their slots stand on that road.
 *
 * The origins below are the region spec's `AT` entries; a test holds them to it.
 */
export const ORIGIN = {
  anvilRest: { x: 128, y: 128 },
  railYards: { x: 224, y: 160 },
  copperbottom: { x: 84, y: 196 },
  quarryCut: { x: 98, y: 98 },
  cinderwell: { x: 284, y: 98 },
  oathhold: { x: 280, y: 33 },
} as const;

type O = { x: number; y: number };
type Slots = readonly (readonly [number, number])[];

/** A place from a rectangle and slots in a stamp's own tiles. */
const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const AR = ORIGIN.anvilRest;
const RY = ORIGIN.railYards;
const CB = ORIGIN.copperbottom;
const QC = ORIGIN.quarryCut;
const CW = ORIGIN.cinderwell;
const OH = ORIGIN.oathhold;
const ZERO = { x: 0, y: 0 };

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'anvilrest.stamp_square': spot(
    AR,
    [30, 37, 36, 22],
    [
      [38, 48],
      [40, 48],
      [42, 48],
      [44, 48],
      [46, 48],
    ],
  ),
  'anvilrest.great_forge': spot(
    AR,
    [3, 13, 18, 7],
    [
      [12, 21],
      [10, 21],
      [14, 21],
      [8, 21],
    ],
  ),
  'anvilrest.apothecary': spot(
    AR,
    [23, 15, 10, 5],
    [
      [28, 21],
      [26, 21],
      [30, 21],
      [24, 21],
    ],
  ),
  'anvilrest.tailor': spot(
    AR,
    [35, 15, 9, 5],
    [
      [39, 21],
      [37, 21],
      [41, 21],
      [35, 21],
    ],
  ),
  'anvilrest.carpentry': spot(
    AR,
    [52, 15, 10, 5],
    [
      [57, 21],
      [55, 21],
      [59, 21],
      [53, 21],
    ],
  ),
  'anvilrest.brass_union_works': spot(
    AR,
    [65, 13, 14, 7],
    [
      [71, 21],
      [69, 21],
      [73, 21],
      [67, 21],
    ],
  ),
  'anvilrest.brass_union_hall': spot(
    AR,
    [82, 15, 11, 5],
    [
      [87, 21],
      [85, 21],
      [89, 21],
      [83, 21],
    ],
  ),
  'anvilrest.rune_house': spot(
    AR,
    [8, 27, 14, 5],
    [
      [14, 33],
      [12, 33],
      [16, 33],
      [10, 33],
    ],
  ),
  'anvilrest.inn': spot(
    AR,
    [5, 52, 15, 5],
    // In the doorway and the lane in front of it: the front wall closes either side of the door.
    [
      [12, 58],
      [11, 58],
      [13, 58],
      [8, 57],
      [10, 57],
    ],
  ),
  'anvilrest.marta_counter': spot(
    AR,
    [33, 61, 11, 5],
    [
      [41, 67],
      [39, 67],
      [43, 67],
      [37, 67],
    ],
  ),
  'anvilrest.assay_office': spot(
    AR,
    [52, 61, 11, 5],
    [
      [60, 67],
      [58, 67],
      [62, 67],
      [56, 67],
    ],
  ),
  'anvilrest.mayors_house': spot(
    AR,
    [29, 77, 14, 6],
    [
      [35, 84],
      [33, 84],
      [37, 84],
      [31, 84],
    ],
  ),
  'anvilrest.home_1': spot(
    AR,
    [23, 6, 8, 5],
    [
      [27, 12],
      [25, 12],
      [29, 12],
      [23, 12],
    ],
  ),
  'anvilrest.home_2': spot(
    AR,
    [35, 6, 8, 5],
    [
      [39, 12],
      [37, 12],
      [41, 12],
      [35, 12],
    ],
  ),
  'anvilrest.home_3': spot(
    AR,
    [8, 38, 8, 5],
    [
      [12, 44],
      [10, 44],
      [14, 44],
      [8, 44],
    ],
  ),
  'anvilrest.home_4': spot(
    AR,
    [70, 38, 8, 5],
    [
      [74, 44],
      [72, 44],
      [76, 44],
      [70, 44],
    ],
  ),
  'anvilrest.home_5': spot(
    AR,
    [82, 38, 8, 5],
    [
      [86, 44],
      [84, 44],
      [88, 44],
      [82, 44],
    ],
  ),
  'anvilrest.home_6': spot(
    AR,
    [22, 61, 8, 5],
    [
      [26, 67],
      [24, 67],
      [28, 67],
      [22, 67],
    ],
  ),
  'anvilrest.home_7': spot(
    AR,
    [5, 78, 8, 5],
    [
      [9, 84],
      [7, 84],
      [11, 84],
      [5, 84],
    ],
  ),
  'anvilrest.home_8': spot(
    AR,
    [17, 78, 8, 5],
    [
      [21, 84],
      [19, 84],
      [23, 84],
      [17, 84],
    ],
  ),
  'anvilrest.home_9': spot(
    AR,
    [52, 78, 8, 5],
    [
      [56, 84],
      [54, 84],
      [58, 84],
      [52, 84],
    ],
  ),
  'anvilrest.home_10': spot(
    AR,
    [63, 78, 8, 5],
    [
      [67, 84],
      [65, 84],
      [69, 84],
      [63, 84],
    ],
  ),
  'yards.switch_tower': spot(
    RY,
    [57, 23, 5, 10],
    [
      [59, 34],
      [57, 34],
      [61, 34],
    ],
  ),
  'yards.cart_depot': spot(
    RY,
    [24, 25, 22, 8],
    [
      [39, 34],
      [33, 34],
      [37, 34],
      [31, 34],
    ],
  ),
  'copperbottom.yard': spot(
    CB,
    [10, 8, 10, 8],
    [
      [13, 12],
      [16, 13],
      [14, 15],
      [18, 11],
    ],
  ),
  'copperbottom.canteen': spot(
    CB,
    [18, 3, 9, 5],
    [
      [21, 9],
      [19, 9],
      [23, 9],
      [17, 9],
    ],
  ),
  'copperbottom.hut_1': spot(
    CB,
    [2, 2, 5, 4],
    [
      [4, 7],
      [2, 7],
      [6, 7],
    ],
  ),
  'copperbottom.hut_2': spot(
    CB,
    [2, 9, 5, 4],
    [
      [5, 14],
      [3, 14],
      [7, 14],
    ],
  ),
  'copperbottom.hut_3': spot(
    CB,
    [2, 16, 5, 4],
    [
      [3, 21],
      [1, 21],
      [5, 21],
    ],
  ),
  'copperbottom.hut_4': spot(
    CB,
    [9, 17, 5, 4],
    [
      [11, 22],
      [9, 22],
      [13, 22],
    ],
  ),
  'copperbottom.hut_5': spot(
    CB,
    [17, 17, 5, 4],
    [
      [19, 22],
      [17, 22],
      [21, 22],
    ],
  ),
  'cinderwell.smelters': spot(
    CW,
    [2, 24, 8, 5],
    [
      [5, 30],
      [3, 30],
      [7, 30],
      [1, 30],
    ],
  ),
  'cinderwell.bathhouse': spot(
    CW,
    [3, 2, 9, 6],
    [
      [7, 9],
      [5, 9],
      [9, 9],
      [3, 9],
    ],
  ),
  'cinderwell.bathhouse_2': spot(
    CW,
    [15, 2, 9, 6],
    [
      [19, 9],
      [17, 9],
      [21, 9],
      [15, 9],
    ],
  ),
  'oathhold.yard': spot(
    OH,
    [4, 21, 14, 10],
    [
      [10, 24],
      [12, 24],
      [10, 26],
      [12, 26],
      [14, 25],
    ],
  ),
  'oathhold.muster': spot(
    OH,
    [23, 15, 14, 15],
    [
      [29, 20],
      [31, 20],
      [33, 20],
      [29, 22],
      [31, 22],
    ],
  ),
  'oathhold.hall': spot(
    OH,
    [12, 4, 14, 8],
    [
      [19, 13],
      [17, 13],
      [21, 13],
      [15, 13],
    ],
  ),
  'oathhold.barracks': spot(
    OH,
    [30, 4, 7, 5],
    [
      [33, 10],
      [31, 10],
      [35, 10],
      [36, 10],
    ],
  ),
  'oathhold.armory': spot(
    OH,
    [3, 4, 6, 5],
    [
      [5, 10],
      [3, 10],
      [7, 10],
    ],
  ),
  'quarry.cut': spot(
    QC,
    [7, 8, 14, 10],
    [
      [15, 15],
      [13, 15],
      [17, 15],
      [15, 17],
    ],
  ),
  'fells.pony_pens': spot(
    ZERO,
    [264, 50, 14, 9],
    [
      [268, 56],
      [270, 55],
      [272, 54],
      [274, 53],
    ],
  ),
  // The lost traveler's camp (POW-M8-10 part B), round the POI's tile (`poi.iv_lost_camp`).
  'ironvale.lost_camp': {
    rect: { x: 206, y: 301, w: 5, h: 5 },
    slots: [
      [206, 303],
      [210, 303],
      [208, 301],
    ],
  },
};
