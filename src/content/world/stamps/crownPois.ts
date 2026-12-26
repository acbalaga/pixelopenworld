import type { StampV2 } from '../../../sim/world/stamp';
import { CR_COOK_YARD } from '../../pois/yards';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { patch, wide } from './crown';
import { each } from './ironvale';

/*
 * The Crown's places of interest (POW-M9-08, regions/08-the-crown): small stamps the region spec drops
 * on the map, built from the tiles the region already draws and a few of their own. Each stamp's open
 * middle is where its place of interest stands. A place on a gate, an island or the ledge has no stamp.
 */

const PAVE = Terrain.WhitePave;
const G = Terrain.Grass;

/** A shrine: something at the back of a square of paving, and a mark either side of it. */
function shrine(id: string, back: string, mark: string, ground: number = G): StampV2 {
  const b = new StampBuilder(5, 5, ground);
  b.rect(1, 1, 3, 3, PAVE);
  b.object(2, 0, back).object(0, 1, mark).object(4, 1, mark);
  return b.toStamp(id);
}

/** A look-out: a rail to lean on, a lamp, and somewhere flat to stand. */
function lookout(id: string, ground: number = G): StampV2 {
  const b = new StampBuilder(7, 5, ground);
  b.rect(1, 1, 5, 4, PAVE);
  for (let x = 1; x < 6; x++) b.object(x, 0, 'tile.balustrade_h');
  b.object(0, 1, 'tile.balustrade_post').object(6, 1, 'tile.crown_lamp');
  return b.toStamp(id);
}

/** One big thing on a worn patch of ground, with whatever fell off it. */
function wreck(
  id: string,
  tile: string,
  bits: readonly [number, number, string][],
  ground: number = G,
): StampV2 {
  const b = new StampBuilder(9, 7, ground);
  patch(b, 4, 4, 4, 2.6, Terrain.Dirt);
  wide(b, tile, 4, 2, 1, 2);
  for (const [x, y, t] of bits) b.object(x, y, t);
  return b.toStamp(id);
}

/** A hermit's one room, with a mat of paving before it. `yard` is what they keep outside. */
function hut(
  id: string,
  v: 0 | 1 | 2,
  yard: readonly [number, number, string][],
  ground: number = G,
): StampV2 {
  const b = new StampBuilder(9, 7, ground);
  b.rect(3, 3, 3, 2, PAVE);
  wide(b, `tile.sky_hut_${v}`, 4, 2, 1, 2);
  for (const [x, y, t] of yard) b.object(x, y, t);
  return b.toStamp(id);
}

/** The last cook's back yard: palace wall, and one door in it that is kept shut. */
function cookYard(): StampV2 {
  const { w, h, door } = CR_COOK_YARD;
  const b = new StampBuilder(w, h, PAVE);
  for (let x = 0; x < w; x++) {
    b.object(x, 0, 'tile.wall_crown_top');
    if (x !== door.x) b.object(x, h - 1, 'tile.wall_crown');
  }
  for (let y = 1; y < h - 1; y++)
    b.object(0, y, 'tile.wall_crown_top').object(w - 1, y, 'tile.wall_crown_top');
  b.object(1, 1, 'tile.great_dresser').object(5, 1, 'tile.barrel').object(1, 3, 'tile.crate');
  return b.toStamp('cr_poi_cook_yard');
}

/** Whoever slept on the roof brought the roof down here with them, when it came. */
function roofSleeper(): StampV2 {
  const b = new StampBuilder(9, 7, G);
  patch(b, 4, 4, 4, 2.6, Terrain.Planks);
  each(b, 'tile.wall_crown_broken', [
    [1, 1],
    [2, 1],
    [6, 1],
    [7, 1],
  ]);
  b.object(4, 1, 'tile.lightning_rod').object(8, 3, 'tile.crate').object(0, 4, 'tile.barrel');
  return b.toStamp('cr_poi_roof_camp');
}

/** A stair that was going somewhere, and a square of paving that its shadow crosses. */
function sunStair(): StampV2 {
  const b = new StampBuilder(9, 8, PAVE);
  wide(b, 'tile.stair_to_nowhere', 4, 2, 1, 2);
  each(b, 'tile.crown_urn', [
    [0, 3],
    [8, 3],
  ]);
  b.detail(2, 5, 'tile.pave_crack').detail(6, 6, 'tile.pave_weed_0');
  return b.toStamp('cr_poi_sun_stair');
}

/** One plinth with nothing on it, in a ring of rocks that have all come to look. */
function lonePlinth(): StampV2 {
  const b = new StampBuilder(7, 7, G);
  b.rect(2, 2, 3, 3, PAVE);
  b.object(3, 2, 'tile.plinth_empty');
  each(b, 'tile.crown_rock_1', [
    [0, 2],
    [6, 2],
    [1, 5],
    [5, 5],
  ]);
  return b.toStamp('cr_poi_lone_plinth');
}

/** Two rows of armor, at attention, and a gap at the front for somebody to stand in. */
function parade(): StampV2 {
  const b = new StampBuilder(11, 8, PAVE);
  for (const y of [1, 3]) for (let x = 1; x < 11; x += 2) b.object(x, y, 'tile.statue_footman');
  b.object(5, 6, 'tile.stump').object(0, 6, 'tile.crown_banner').object(10, 6, 'tile.crown_banner');
  return b.toStamp('cr_poi_parade');
}

/** Four weather vanes that have never agreed about anything. */
function vanes(): StampV2 {
  const b = new StampBuilder(7, 7, Terrain.StormRock);
  each(b, 'tile.weather_vane', [
    [1, 1],
    [5, 1],
    [1, 5],
    [5, 5],
  ]);
  b.rect(2, 2, 3, 3, PAVE);
  return b.toStamp('cr_poi_vanes');
}

/** A maze's worth of hedge, clipped into letters, and grown out since. */
function hedgeLetters(): StampV2 {
  const b = new StampBuilder(15, 7, G);
  const rows = [
    '#...###..#.#.#',
    '#...#....#.#.#',
    '#...##...#.#.#',
    '#...#........',
    '###.###..#.#.#',
  ];
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === '#') b.object(x, y + 1, 'tile.hedge_block');
    }),
  );
  b.object(14, 5, 'tile.hedge_spire');
  return b.toStamp('cr_poi_hedge_letters');
}

/** A kennel fit for a king's dog, with a gilt lock on it. */
function kennel(): StampV2 {
  const b = new StampBuilder(7, 6, PAVE);
  b.claim(3, 1, 1, 1, 'tile.gilt_kennel');
  for (const x of [2, 4]) b.object(x, 1, 'tile.cr_solid');
  b.object(3, 1, 'tile.gilt_kennel');
  each(b, 'tile.balustrade_h', [
    [0, 0],
    [1, 0],
    [5, 0],
    [6, 0],
  ]);
  b.detail(5, 4, 'tile.pave_weed_1');
  return b.toStamp('cr_poi_kennel');
}

/** A door, in its frame, open on a piece of sky. There is grass behind it. */
function doorInSky(): StampV2 {
  const b = new StampBuilder(5, 5, G);
  b.rect(1, 1, 3, 3, PAVE);
  b.object(2, 1, 'tile.lone_doorway');
  b.object(0, 1, 'tile.crown_urn').object(4, 1, 'tile.crown_urn');
  return b.toStamp('cr_poi_door');
}

/** One long table, one chair, and one place laid. */
function dinner(): StampV2 {
  const b = new StampBuilder(9, 5, PAVE);
  for (let x = 2; x < 7; x++) b.object(x, 2, 'tile.guest_table');
  b.object(1, 2, 'tile.chair_gilt').object(8, 1, 'tile.crown_lamp').object(0, 1, 'tile.crown_lamp');
  return b.toStamp('cr_poi_dinner');
}

/** A pebble a hand above the ground, with a rail round it, in case. */
function pebble(): StampV2 {
  const b = new StampBuilder(5, 6, Terrain.StormRock);
  b.rect(1, 1, 3, 3, PAVE);
  b.object(2, 1, 'tile.floating_pebble');
  each(b, 'tile.balustrade_post', [
    [0, 0],
    [4, 0],
    [0, 3],
    [4, 3],
  ]);
  return b.toStamp('cr_poi_pebble');
}

/** A fountain that has it the wrong way up. */
function upFountain(): StampV2 {
  const b = new StampBuilder(7, 7, PAVE);
  wide(b, 'tile.fountain_up', 3, 3, 1, 2);
  each(b, 'tile.crown_urn', [
    [0, 0],
    [6, 0],
    [0, 6],
    [6, 6],
  ]);
  return b.toStamp('cr_poi_up_fountain');
}

/** Maud's yard: a house with one wall left, leaning, and her tent well out from under it. */
function maudYard(): StampV2 {
  const b = new StampBuilder(14, 11, PAVE);
  for (let x = 1; x < 9; x++) {
    b.object(x, 0, 'tile.wall_crown_top');
    b.object(x, 1, x % 3 === 2 ? 'tile.wall_crown_window' : 'tile.wall_crown');
  }
  for (let y = 1; y < 6; y++) b.object(0, y, 'tile.wall_crown_top');
  each(b, 'tile.wall_crown_broken', [
    [0, 6],
    [9, 1],
  ]);
  each(b, 'tile.crown_rock_1', [
    [2, 4],
    [7, 3],
    [1, 8],
  ]);
  b.object(4, 3, 'tile.crate').object(9, 7, 'tile.barrel').object(13, 4, 'tile.white_logs');
  wide(b, 'tile.crown_tent_1', 11, 2, 1);
  b.detail(3, 9, 'tile.pave_crack').detail(8, 9, 'tile.pave_weed_0');
  return b.toStamp('cr_maud_yard');
}

/** The clearing Ambrose has dug over, down the path from the lodge. */
function nursery(): StampV2 {
  const b = new StampBuilder(13, 6, G);
  patch(b, 6, 3, 6, 2.4, Terrain.Dirt);
  b.object(0, 0, 'tile.stump').object(12, 1, 'tile.white_logs');
  return b.toStamp('cr_nursery');
}

export const CR_POI_STAMPS: readonly StampV2[] = [
  shrine('cr_poi_shrine_threshold', 'tile.crown_column', 'tile.crown_urn'),
  shrine('cr_poi_shrine_ferry', 'tile.kite_post', 'tile.balustrade_post'),
  shrine('cr_poi_shrine_rain', 'tile.lightning_rod', 'tile.crown_urn', Terrain.StormRock),
  shrine('cr_poi_shrine_wood', 'tile.white_logs', 'tile.stump', Terrain.GoldLitter),
  shrine('cr_poi_shrine_kitchen', 'tile.great_dresser', 'tile.barrel', PAVE),
  shrine('cr_poi_shrine_snow', 'tile.statue_footman', 'tile.crown_lamp', Terrain.Snow),
  lookout('cr_poi_lookout'),
  lookout('cr_poi_lookout_storm', Terrain.StormRock),
  wreck('cr_poi_carriage', 'tile.fallen_carriage', [
    [7, 5, 'tile.crate'],
    [1, 5, 'tile.chair_gilt'],
  ]),
  wreck(
    'cr_poi_barge',
    'tile.sky_barge',
    [
      [8, 4, 'tile.barrel'],
      [1, 5, 'tile.crate'],
    ],
    Terrain.StormRock,
  ),
  wreck('cr_poi_bell', 'tile.dropped_bell', [[8, 5, 'tile.wall_crown_broken']], PAVE),
  wreck('cr_poi_bridge', 'tile.crown_arch', [
    [0, 3, 'tile.balustrade_post'],
    [8, 3, 'tile.balustrade_post'],
    [6, 6, 'tile.crown_rock_1'],
  ]),
  hut(
    'cr_poi_kite_flyer',
    0,
    [
      [1, 4, 'tile.kite_post'],
      [7, 3, 'tile.kite_post'],
      [8, 5, 'tile.kite_post'],
    ],
    Terrain.StormRock,
  ),
  hut('cr_poi_painter', 1, [
    [1, 4, 'tile.cloud_easel'],
    [7, 4, 'tile.cloud_easel'],
  ]),
  hut(
    'cr_poi_cook',
    2,
    [
      [1, 3, 'tile.barrel'],
      [7, 3, 'tile.fuel_store'],
      [8, 5, 'tile.guest_table'],
    ],
    PAVE,
  ),
  cookYard(),
  roofSleeper(),
  sunStair(),
  lonePlinth(),
  parade(),
  vanes(),
  hedgeLetters(),
  kennel(),
  doorInSky(),
  dinner(),
  pebble(),
  upFountain(),
  maudYard(),
  nursery(),
];
