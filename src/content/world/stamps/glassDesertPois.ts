import type { StampV2 } from '../../../sim/world/stamp';
import { GD_POTTER_YARD } from '../../pois/yards';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { each } from './ironvale';
import { wagon, wide } from './mirage';

/*
 * The Glass Desert's places of interest (POW-M9-07 part B, regions/07-glass-desert): small stamps the
 * region spec drops on the map, built from the tiles the region already draws. Each stamp's open middle
 * is where its place of interest stands. A place on the buried tower, at the Mirror Stair or on the
 * terrace has no stamp of its own.
 */

const D = Terrain.Dune;

/** A shrine: something at the back of a square of paving, and a mark either side of it. */
function shrine(id: string, back: string, mark: string, ground: number = D): StampV2 {
  const b = new StampBuilder(5, 5, ground);
  b.rect(1, 1, 3, 3, Terrain.OldPaving);
  b.object(2, 0, back).object(0, 1, mark).object(4, 1, mark);
  return b.toStamp(id);
}

/** A look-out: a pole with a flag, a jar of water and somewhere flat to stand. */
function lookout(): StampV2 {
  const b = new StampBuilder(5, 5, D);
  b.rect(1, 1, 3, 3, Terrain.Drove);
  b.object(1, 0, 'tile.drover_pole').object(4, 1, 'tile.water_jars');
  return b.toStamp('gd_poi_lookout');
}

/** A wagon that got no farther. */
function brokenWagon(): StampV2 {
  const b = new StampBuilder(9, 7, D);
  wagon(b, 'home', 4, 2);
  b.object(1, 3, 'tile.half_wheel').object(7, 4, 'tile.half_wheel').object(7, 1, 'tile.sand_bank');
  b.detail(2, 5, 'tile.rug_red').detail(6, 6, 'tile.sand_tracks');
  return b.toStamp('gd_poi_wagon');
}

/** A sled with a sail, made for the glass, a long way from it. */
function sandSled(): StampV2 {
  const b = new StampBuilder(7, 5, D);
  b.object(1, 1, 'tile.sail_post').object(5, 1, 'tile.sail_post').object(3, 0, 'tile.crate');
  b.overhead(3, 1, 'tile.sail_1');
  for (let y = 3; y < 5; y++) b.detail(3, y, 'tile.sand_tracks');
  return b.toStamp('gd_poi_sand_sled');
}

/** Five saddles in a row, and nothing under them. */
function saddles(): StampV2 {
  const b = new StampBuilder(11, 5, D);
  each(b, 'tile.camel_saddle', [
    [1, 1],
    [3, 1],
    [5, 1],
    [7, 1],
    [9, 1],
  ]);
  b.object(10, 3, 'tile.fodder');
  return b.toStamp('gd_poi_saddles');
}

/** A salt cart, still loaded. */
function saltCart(): StampV2 {
  const b = new StampBuilder(7, 5, Terrain.SaltPan);
  b.object(2, 1, 'tile.half_wheel').object(4, 1, 'tile.half_wheel');
  each(b, 'tile.salt_stack', [
    [3, 1],
    [3, 0],
    [6, 3],
  ]);
  return b.toStamp('gd_poi_salt_cart');
}

/** A hermit's tent, with a mat before it. `yard` is what they keep outside. */
function tent(
  id: string,
  look: 0 | 1,
  yard: readonly [number, number, string][],
  ground: number = D,
): StampV2 {
  const b = new StampBuilder(7, 6, ground);
  b.rect(2, 2, 3, 2, Terrain.Mats);
  wide(b, `tile.silk_tent_${look}`, 3, 1, 1, 2);
  for (const [x, y, tile] of yard) b.object(x, y, tile);
  return b.toStamp(id);
}

/** The potter's back yard: old walls, and one door in them that is kept shut. */
function potterYard(): StampV2 {
  const { w, h, door } = GD_POTTER_YARD;
  const b = new StampBuilder(w, h, Terrain.OldPaving);
  for (let x = 0; x < w; x++) {
    b.object(x, 0, 'tile.old_wall_top');
    if (x !== door.x) b.object(x, h - 1, 'tile.old_wall');
  }
  for (let y = 1; y < h - 1; y++)
    b.object(0, y, 'tile.old_wall_top').object(w - 1, y, 'tile.old_wall_top');
  b.object(1, 1, 'tile.old_jars').object(5, 1, 'tile.water_jars').object(1, 3, 'tile.jar_fallen');
  return b.toStamp('gd_poi_potter_yard');
}

/** The lost traveler's camp: swept sand, a dead fire and a flag tied to nothing. */
function lostCamp(): StampV2 {
  const b = new StampBuilder(7, 7, D);
  b.rect(1, 1, 5, 5, Terrain.Drove);
  b.object(1, 0, 'tile.crate').object(5, 0, 'tile.cushions').object(0, 4, 'tile.drover_pole');
  return b.toStamp('gd_poi_lost_camp');
}

/** A sundial with its arm broken off, and the hours set round it in stones. */
function sundial(): StampV2 {
  const b = new StampBuilder(9, 7, D);
  b.rect(1, 1, 7, 5, Terrain.OldPaving);
  b.object(4, 1, 'tile.old_column_broken');
  each(b, 'tile.jar_fallen', [
    [0, 4],
    [8, 4],
  ]);
  b.object(1, 6, 'tile.old_jars').object(7, 6, 'tile.old_jars');
  return b.toStamp('gd_poi_sundial');
}

/** Glasses stood in a curve on the flats, each with a different amount of nothing in it. */
function glasses(): StampV2 {
  const b = new StampBuilder(9, 5, Terrain.Glass);
  each(b, 'tile.glass_spire_0', [
    [0, 2],
    [2, 0],
    [6, 0],
  ]);
  each(b, 'tile.glass_spire_1', [
    [1, 1],
    [4, 0],
    [7, 1],
    [8, 2],
  ]);
  return b.toStamp('gd_poi_glasses');
}

/** A table of sand with a rake beside it. */
function sandTable(): StampV2 {
  const b = new StampBuilder(7, 5, D);
  b.rect(1, 2, 5, 2, Terrain.Mats);
  b.object(3, 1, 'tile.map_table').object(1, 0, 'tile.sail_post').object(5, 0, 'tile.sail_post');
  b.overhead(3, 0, 'tile.sail_0');
  return b.toStamp('gd_poi_sand_table');
}

/** A door, in its frame, with nothing on either side of it. */
function loneDoor(): StampV2 {
  const b = new StampBuilder(5, 5, D);
  b.object(1, 1, 'tile.old_column').object(3, 1, 'tile.old_column').object(2, 1, 'tile.read_gate');
  b.rect(1, 2, 3, 2, Terrain.OldPaving);
  return b.toStamp('gd_poi_lone_door');
}

/** Four jars at the corners of a square. Three are full. */
function fourJars(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.OldPaving);
  each(b, 'tile.water_jars', [
    [0, 0],
    [4, 0],
    [0, 4],
  ]);
  b.object(4, 4, 'tile.old_jars');
  return b.toStamp('gd_poi_four_jars');
}

/** A harp for the wind: four posts, and cord between them. */
function windHarp(): StampV2 {
  const b = new StampBuilder(7, 5, D);
  each(b, 'tile.sail_post', [
    [0, 1],
    [2, 0],
    [4, 0],
    [6, 1],
  ]);
  b.rect(1, 2, 5, 2, Terrain.Drove);
  return b.toStamp('gd_poi_wind_harp');
}

/** A patch of grass on the glass, with frost on it at noon. */
function coldSpot(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.Glass);
  b.rect(1, 1, 3, 3, Terrain.Grass);
  b.detail(1, 1, 'tile.flower_white_0').detail(3, 2, 'tile.silk_grass_wild');
  b.object(0, 0, 'tile.glass_spire_1');
  return b.toStamp('gd_poi_cold_spot');
}

/** A palm that somebody ties a ribbon to every time they pass. A great many people have passed. */
function ribbonPalm(): StampV2 {
  const b = new StampBuilder(5, 5, D);
  b.object(2, 1, 'tile.ironpalm_0_trunk').overhead(2, 1, 'tile.ironpalm_0_canopy');
  b.detail(1, 2, 'tile.rug_red').detail(3, 2, 'tile.rug_blue');
  b.object(0, 1, 'tile.drover_pole').object(4, 1, 'tile.drover_pole');
  return b.toStamp('gd_poi_ribbon_palm');
}

/** Footprints in the glass, from when it was soft. */
function glassPrints(): StampV2 {
  const b = new StampBuilder(5, 7, Terrain.Glass);
  for (let y = 1; y < 7; y++) b.detail(2, y, 'tile.sand_tracks');
  return b.toStamp('gd_poi_glass_prints');
}

/** One chair, facing west. */
function chair(): StampV2 {
  const b = new StampBuilder(7, 5, D);
  b.detail(3, 3, 'tile.rug_blue').detail(5, 2, 'tile.sand_tracks');
  b.object(6, 0, 'tile.sand_bank');
  return b.toStamp('gd_poi_chair');
}

/** Amara's gardens: a low wall, five beds in two rows and a tent in the corner. */
function gardens(): StampV2 {
  const b = new StampBuilder(13, 9, Terrain.Grass);
  wide(b, 'tile.silk_tent_1', 10, 1, 1, 2);
  for (const [x, y] of [
    [0, 4],
    [3, 4],
    [6, 4],
    [9, 4],
    [2, 7],
  ] as const) {
    b.rect(x, y, 2, 1, Terrain.Dirt);
    b.detail(x, y, 'tile.silk_grass_wild');
  }
  each(b, 'tile.water_jars', [
    [0, 0],
    [12, 6],
  ]);
  b.object(7, 1, 'tile.fodder').object(4, 0, 'tile.ironpalm_0_trunk');
  b.overhead(4, 0, 'tile.ironpalm_0_canopy');
  return b.toStamp('gd_gardens');
}

/** Idris's tent, in the lee of the House of Rules. */
const readersTent = (): StampV2 =>
  tent(
    'gd_readers_tent',
    0,
    [
      [0, 1, 'tile.map_table'],
      [6, 1, 'tile.old_jars'],
      [6, 4, 'tile.night_lamp'],
    ],
    Terrain.OldPaving,
  );

/** The old city's gate: two piers of named stones, and the road through the middle of them. */
function nameGate(): StampV2 {
  const b = new StampBuilder(23, 8, Terrain.OldPaving);
  for (const x of [8, 9, 13, 14])
    b.object(x, 1, 'tile.old_wall_top').object(x, 2, 'tile.old_wall_carved');
  each(b, 'tile.old_column', [
    [0, 2],
    [22, 2],
  ]);
  b.object(1, 6, 'tile.jar_fallen').object(21, 6, 'tile.old_column_broken');
  return b.toStamp('gd_name_gate');
}

/** The wagon that stuck: its wheels are the request's. */
function stuckWagon(): StampV2 {
  const b = new StampBuilder(9, 7, D);
  wagon(b, 'store', 4, 3);
  each(b, 'tile.sand_bank', [
    [2, 5],
    [6, 5],
  ]);
  return b.toStamp('gd_stuck_wagon');
}

/** The dune over Joss's grandmother's wagon. */
function buriedWagon(): StampV2 {
  const b = new StampBuilder(9, 8, D);
  each(b, 'tile.sand_bank', [
    [1, 2],
    [2, 1],
    [6, 1],
    [7, 3],
    [1, 5],
    [7, 6],
  ]);
  return b.toStamp('gd_buried_wagon');
}

/** Two palms that lean on each other, and damp ground under them. */
function leaningPalms(): StampV2 {
  const b = new StampBuilder(7, 7, D);
  b.rect(2, 2, 3, 4, Terrain.Grass);
  for (const x of [1, 5])
    b.object(x, 2, `tile.ironpalm_${x === 1 ? 0 : 1}_trunk`).overhead(
      x,
      2,
      `tile.ironpalm_${x === 1 ? 0 : 1}_canopy`,
    );
  b.detail(2, 5, 'tile.silk_grass_wild');
  return b.toStamp('gd_leaning_palms');
}

/** What the best map leaves out: a spring no bigger than a table. */
function spring(): StampV2 {
  const b = new StampBuilder(7, 7, Terrain.RedFloor);
  b.rect(1, 1, 5, 5, Terrain.Grass);
  b.detail(1, 4, 'tile.flower_white_0').detail(5, 2, 'tile.silk_grass_wild');
  b.object(0, 0, 'tile.red_rock_0').object(6, 0, 'tile.red_rock_1');
  return b.toStamp('gd_left_out_spring');
}

export const GD_POI_STAMPS: readonly StampV2[] = [
  shrine('gd_poi_shrine_well', 'tile.old_column', 'tile.water_jars'),
  shrine('gd_poi_shrine_drover', 'tile.drover_pole', 'tile.half_wheel'),
  shrine('gd_poi_shrine_salt', 'tile.salt_stack', 'tile.night_lamp', Terrain.SaltPan),
  shrine('gd_poi_shrine_shade', 'tile.old_wall_carved', 'tile.lamp_row'),
  shrine('gd_poi_shrine_glass', 'tile.glass_spire_0', 'tile.glass_spire_1', Terrain.Glass),
  shrine('gd_poi_shrine_door', 'tile.old_wall_carved', 'tile.old_column', Terrain.OldPaving),
  lookout(),
  brokenWagon(),
  sandSled(),
  saddles(),
  saltCart(),
  tent('gd_poi_shade_seller', 0, [
    [0, 1, 'tile.sail_post'],
    [6, 1, 'tile.sail_post'],
    [6, 4, 'tile.sign_post'],
  ]),
  tent('gd_poi_star_counter', 1, [
    [0, 1, 'tile.star_board'],
    [6, 2, 'tile.star_board'],
    [0, 4, 'tile.night_lamp'],
  ]),
  tent('gd_poi_potter', 0, [
    [0, 1, 'tile.old_jars'],
    [0, 3, 'tile.water_jars'],
    [0, 5, 'tile.jar_fallen'],
  ]),
  potterYard(),
  lostCamp(),
  sundial(),
  glasses(),
  sandTable(),
  loneDoor(),
  fourJars(),
  windHarp(),
  coldSpot(),
  ribbonPalm(),
  glassPrints(),
  chair(),
  gardens(),
  readersTent(),
  nameGate(),
  stuckWagon(),
  buriedWagon(),
  leaningPalms(),
  spring(),
];
