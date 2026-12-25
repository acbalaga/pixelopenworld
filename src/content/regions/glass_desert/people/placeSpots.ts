import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in the Glass Desert (POW-M9-07 part B), in region tiles, as
 * Frostspine's are written. `rect` is the place; `slots` are open tiles in it or just before its door,
 * nearest the front first, at least two tiles apart. A wagon's rect is the part its stamp names.
 * Mirage's are on the city's own ground, so they go with it from well to well.
 *
 * The origins below are the region spec's `AT` entries; a test holds them to it.
 */
export const ORIGIN = {
  mirage: { x: 0, y: 384 },
  lanternSteps: { x: 320, y: 226 },
  saltcamp: { x: 66, y: 194 },
  mapHall: { x: 66, y: 68 },
  gardens: { x: 208, y: 311 },
  readersTent: { x: 224, y: 203 },
  rules: { x: 196, y: 196 },
  burningGlass: { x: 292, y: 68 },
  mirrorStair: { x: 353, y: 130 },
} as const;

type O = { x: number; y: number };
type Slots = readonly (readonly [number, number])[];

/** A place from a rectangle and slots in a stamp's own tiles. */
const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const MI = ORIGIN.mirage;
const LS = ORIGIN.lanternSteps;
const SC = ORIGIN.saltcamp;
const MH = ORIGIN.mapHall;

/** A wagon people live in, by the middle of its foot: two tiles before it, and one either side. */
const home = (x: number, y: number): PlaceSpot =>
  spot(
    MI,
    [x - 1, y - 1, 3, 2],
    [
      [x, y + 1],
      [x - 2, y + 2],
      [x + 2, y + 2],
    ],
  );
/** A craft wagon on the ring, `w` wide with its tools: the street before it. */
const craft = (x: number, w: number): PlaceSpot =>
  spot(
    MI,
    [x - 1, 28, w, 4],
    [
      [x, 32],
      [x + 2, 33],
      [x - 1, 34],
    ],
  );

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'mirage.square': spot(
    MI,
    [36, 37, 24, 18],
    [
      [47, 47],
      [44, 46],
      [50, 46],
      [42, 43],
      [52, 48],
      [41, 48],
      [46, 50],
      [53, 42],
    ],
  ),
  'mirage.smithy': craft(33, 7),
  'mirage.wright': craft(41, 5),
  'mirage.weaver': craft(47, 5),
  'mirage.tinker': craft(53, 5),
  'mirage.still': craft(59, 5),
  'mirage.rune_house': spot(
    MI,
    [18, 42, 9, 4],
    [
      [22, 46],
      [20, 47],
      [24, 47],
    ],
  ),
  'mirage.inn': spot(
    MI,
    [72, 42, 5, 3],
    [
      [74, 45],
      [72, 46],
      [76, 46],
      [71, 47],
    ],
  ),
  'mirage.inn_yard': spot(
    MI,
    [66, 50, 17, 8],
    [
      [75, 53],
      [77, 54],
      [73, 54],
      [70, 54],
      [79, 56],
      [71, 57],
    ],
  ),
  'mirage.market': spot(
    MI,
    [15, 60, 28, 4],
    [
      [37, 64],
      [34, 64],
      [22, 64],
      [18, 64],
      [26, 64],
      [30, 65],
    ],
  ),
  'mirage.camel_lines': spot(
    MI,
    [16, 71, 15, 10],
    [
      [22, 72],
      [24, 74],
      [20, 75],
    ],
  ),
  'mirage.home_1': home(55, 65),
  'mirage.home_2': home(63, 65),
  'mirage.home_3': home(71, 65),
  'mirage.home_4': home(79, 65),
  'mirage.home_5': home(55, 75),
  'mirage.home_6': home(63, 75),
  // Lantern Steps: two doors on the lower row, one on the upper, the terrace and the stair between.
  'lantern_steps.lamp_room': spot(
    LS,
    [7, 14, 5, 1],
    [
      [9, 15],
      [7, 15],
      [11, 15],
    ],
  ),
  'lantern_steps.hunters_room': spot(
    LS,
    [15, 14, 5, 1],
    [
      [17, 15],
      [15, 15],
      [19, 15],
    ],
  ),
  'lantern_steps.upper_room': spot(
    LS,
    [12, 6, 5, 1],
    [
      [14, 7],
      [12, 7],
      [16, 7],
    ],
  ),
  'lantern_steps.terrace': spot(
    LS,
    [2, 15, 26, 8],
    [
      [12, 20],
      [16, 21],
      [14, 22],
      [21, 18],
      [8, 18],
      [18, 19],
    ],
  ),
  'lantern_steps.stair': spot(
    LS,
    [2, 8, 3, 8],
    [
      [3, 12],
      [3, 10],
      [4, 14],
    ],
  ),
  'saltcamp.cutters_hut': spot(
    SC,
    [2, 2, 7, 4],
    [
      [5, 6],
      [3, 6],
      [7, 6],
    ],
  ),
  'saltcamp.weigh_hut': spot(
    SC,
    [11, 1, 5, 4],
    [
      [13, 5],
      [11, 5],
      [15, 5],
    ],
  ),
  'saltcamp.breeders_hut': spot(
    SC,
    [3, 14, 6, 4],
    [
      [5, 18],
      [3, 18],
      [7, 18],
    ],
  ),
  'saltcamp.saws': spot(
    SC,
    [17, 2, 9, 8],
    [
      [21, 9],
      [18, 6],
      [24, 9],
      [21, 5],
    ],
  ),
  'saltcamp.pens': spot(
    SC,
    [17, 12, 10, 9],
    [
      [20, 16],
      [22, 17],
      [24, 15],
    ],
  ),
  'map_hall.hall': spot(
    MH,
    [9, 9, 5, 4],
    [
      [11, 13],
      [9, 14],
      [13, 14],
    ],
  ),
  'map_hall.tables': spot(
    MH,
    [6, 13, 14, 5],
    [
      [15, 15],
      [11, 16],
      [8, 16],
      [17, 17],
    ],
  ),
  'oasis.gardens': spot(
    ORIGIN.gardens,
    [0, 3, 13, 6],
    [
      [6, 5],
      [3, 5],
      [9, 5],
      [6, 8],
    ],
  ),
  'oasis.gardeners_tent': spot(
    ORIGIN.gardens,
    [9, 0, 3, 2],
    [
      [10, 2],
      [8, 3],
      [12, 3],
    ],
  ),
  'buried_city.court': spot(
    ORIGIN.rules,
    [4, 8, 18, 8],
    [
      [12, 11],
      [9, 12],
      [15, 12],
      [12, 14],
    ],
  ),
  'buried_city.readers_tent': spot(
    ORIGIN.readersTent,
    [2, 0, 3, 2],
    [
      [3, 2],
      [1, 3],
      [5, 3],
    ],
  ),
  'burning_glass.front': spot(
    ORIGIN.burningGlass,
    [8, 15, 7, 5],
    [
      [11, 18],
      [9, 19],
      [13, 20],
    ],
  ),
  'mirror_stair.gate': spot(
    ORIGIN.mirrorStair,
    [10, 9, 11, 8],
    [
      [15, 11],
      [13, 12],
      [17, 13],
    ],
  ),
  // The lost Traveler's camp, round `poi.gd_lost_camp`.
  'glass_desert.lost_camp': {
    rect: { x: 288, y: 314, w: 5, h: 5 },
    slots: [
      [290, 316],
      [288, 318],
      [292, 317],
    ],
  },
};
