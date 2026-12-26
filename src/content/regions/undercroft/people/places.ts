import type { PlaceDef, PlaceSpot } from '../../../people/placeTypes';
import { HALFWAY } from '../../../world/dungeons/halfwayHouses';
import { DIGGINGS } from '../../../world/dungeons/oldDiggings';
import { UNDERLAKE } from '../../../world/dungeons/underlake';

/**
 * Where Travelers are to be found under the world (POW-M9-09): nobody lives here, and a few come down as far
 * as they dare. The last stretch of the Halfway Houses is where they camp. Data only.
 */
const at = (id: string, indoors = true): PlaceDef => ({ id, area: 'undercroft', indoors });

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    at('halfway_houses.camp'),
    at('halfway_houses.stall'),
    at('halfway_houses.street'),
    at('underlake.shelf'),
    at('old_diggings.seam'),
  ].map((p) => [p.id, p]),
);

type Built = { regionTile(room: string, t: { x: number; y: number }): { x: number; y: number } };
const spot = (
  d: Built,
  room: string,
  r: readonly [number, number, number, number],
  slots: readonly (readonly [number, number])[],
): PlaceSpot => ({
  rect: { ...d.regionTile(room, { x: r[0], y: r[1] }), w: r[2], h: r[3] },
  slots: slots.map(([x, y]) => {
    const t = d.regionTile(room, { x, y });
    return [t.x, t.y] as const;
  }),
});

export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'halfway_houses.camp': spot(
    HALFWAY,
    's4',
    [8, 3, 12, 5],
    [
      [10, 6],
      [12, 6],
      [15, 6],
      [17, 6],
      [9, 4],
      [16, 4],
    ],
  ),
  'halfway_houses.stall': spot(
    HALFWAY,
    's4',
    [21, 4, 5, 4],
    [
      [23, 6],
      [21, 6],
    ],
  ),
  'halfway_houses.street': spot(
    HALFWAY,
    's4',
    [4, 6, 6, 2],
    [
      [5, 7],
      [7, 7],
      [18, 7],
    ],
  ),
  'underlake.shelf': spot(
    UNDERLAKE,
    'l3',
    [3, 1, 6, 5],
    [
      [7, 2],
      [7, 4],
      [4, 4],
    ],
  ),
  'old_diggings.seam': spot(
    DIGGINGS,
    'o4',
    [4, 2, 8, 4],
    [
      [7, 3],
      [9, 4],
      [6, 4],
    ],
  ),
};
