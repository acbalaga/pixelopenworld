import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in the Crown (POW-M9-08), in region tiles, as the Glass Desert's are
 * written. `rect` is the place; `slots` are open tiles in it or just before its door, nearest the front
 * first, at least two tiles apart.
 *
 * The origins below are the region spec's `AT` and `ISLANDS` entries; a test holds them to it.
 */
export const ORIGIN = {
  westGate: { x: 0, y: 196 },
  firstCamp: { x: 48, y: 214 },
  coldForge: { x: 172, y: 222 },
  lodge: { x: 326, y: 258 },
  lightningHouse: { x: 44, y: 62 },
  leaningWall: { x: 226, y: 265 },
  hester: { x: 258, y: 170 },
  garrison: { x: 98, y: 283 },
  evening: { x: 66, y: 164 },
  // An arcade by the southern road, and the Saddlers' square in the streets (POW-M9-27).
  arcade: { x: 126, y: 274 },
  saddlers: { x: 213, y: 409 },
} as const;

type O = { x: number; y: number };
type Slots = readonly (readonly [number, number])[];

const spot = (o: O, r: readonly [number, number, number, number], s: Slots): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
const { westGate: WG, firstCamp: FC, coldForge: CF, lodge: LO } = ORIGIN;
const { lightningHouse: LH, leaningWall: LW, hester: HE } = ORIGIN;

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'west_gate.guardroom': spot(
    WG,
    [3, 5, 6, 2],
    [
      [5, 7],
      [3, 8],
      [7, 8],
    ],
  ),
  'west_gate.post': spot(
    WG,
    [9, 6, 10, 12],
    [
      [16, 15],
      [11, 9],
      [18, 9],
    ],
  ),
  // First Camp: the tents, the fire, and the big tent Travelers get under when it rains.
  'first_camp.tent': spot(
    FC,
    [11, 4, 3, 1],
    [
      [13, 5],
      [11, 6],
      [14, 6],
    ],
  ),
  'first_camp.tents': spot(
    FC,
    [18, 4, 8, 6],
    [
      [19, 6],
      [24, 10],
      [21, 7],
      [17, 7],
      [22, 11],
      [26, 11],
      [19, 9],
    ],
  ),
  'first_camp.fire': spot(
    FC,
    [9, 7, 13, 9],
    [
      [14, 12],
      [15, 8],
      [18, 10],
      [10, 12],
      [13, 14],
      [20, 12],
      [19, 15],
      [16, 14],
    ],
  ),
  // The Cold Forge's square, where Travelers work once they have come this far.
  'cold_forge.square': spot(
    CF,
    [16, 14, 16, 12],
    [
      [24, 15],
      [22, 21],
      [16, 20],
      [26, 21],
      [16, 15],
    ],
  ),
  'woodwards_lodge.house': spot(
    LO,
    [7, 7, 5, 2],
    [
      [9, 9],
      [7, 10],
      [11, 10],
    ],
  ),
  'woodwards_lodge.stacks': spot(
    LO,
    [4, 5, 16, 11],
    [
      [14, 10],
      [16, 7],
      [10, 12],
    ],
  ),
  'lightning_house.tower': spot(
    LH,
    [10, 10, 4, 3],
    [
      [12, 13],
      [10, 14],
      [14, 14],
    ],
  ),
  'lightning_house.pens': spot(
    LH,
    [12, 14, 12, 6],
    [
      [14, 17],
      [13, 15],
      [14, 19],
    ],
  ),
  'leaning_wall.tent': spot(
    LW,
    [10, 2, 3, 1],
    [
      [11, 3],
      [9, 4],
      [12, 5],
    ],
  ),
  'leaning_wall.wall': spot(
    LW,
    [1, 1, 8, 7],
    [
      [5, 5],
      [3, 6],
      [7, 6],
    ],
  ),
  'hesters_stone.house': spot(
    HE,
    [4, 4, 3, 1],
    [
      [5, 5],
      [3, 5],
      [7, 5],
    ],
  ),
  'hesters_stone.garden': spot(
    HE,
    [2, 5, 8, 4],
    [
      [5, 8],
      [7, 7],
      [4, 6],
    ],
  ),
  // The two courts whose doors are shut, for now.
  'garrison.court': spot(
    ORIGIN.garrison,
    [2, 10, 22, 8],
    [
      [13, 12],
      [16, 14],
      [10, 14],
    ],
  ),
  'long_evening.lawn': spot(
    ORIGIN.evening,
    [2, 10, 20, 8],
    [
      [12, 12],
      [9, 14],
      [14, 15],
    ],
  ),
  // Under what is left of an arcade, by the road through the courts.
  'crown_arcade.stalls': spot(
    ORIGIN.arcade,
    [1, 2, 15, 7],
    [
      [8, 5],
      [3, 6],
      [12, 6],
      [10, 7],
      [5, 6],
    ],
  ),
  // The square beside the stair from the Undercroft, round a fire somebody keeps in.
  'lower_streets.saddlers': spot(
    ORIGIN.saddlers,
    [1, 4, 11, 7],
    [
      [4, 7],
      [6, 7],
      [2, 7],
      [8, 8],
      [4, 10],
      [10, 10],
    ],
  ),
};
