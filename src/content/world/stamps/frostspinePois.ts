import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { abbeyHouse } from './highhearth';
import { each } from './ironvale';

/*
 * Frostspine's places of interest (POW-M9-05 part B, regions/06-frostspine section 12): small stamps
 * the region spec drops on the map, built from the tiles the region already draws. Each stamp's open
 * middle is where its place of interest stands. A place inside a settlement, on the summit or at the
 * beacon has no stamp of its own.
 */

const S = Terrain.Snow;

/** A pilgrims' shrine: a white stone at the back of a square of court stone, and a mark either side. */
function shrine(id: string, mark: string): StampV2 {
  const b = new StampBuilder(5, 5, S);
  b.rect(1, 1, 3, 3, Terrain.Court);
  b.object(2, 0, 'tile.white_stone').object(0, 1, mark).object(4, 1, mark);
  return b.toStamp(id);
}

/** A look-out: a cairn, a flag and somewhere flat to stand. */
function lookout(): StampV2 {
  const b = new StampBuilder(5, 5, S);
  b.rect(1, 1, 3, 3, Terrain.Court);
  b.object(1, 0, 'tile.cairn').object(4, 1, 'tile.snow_flags');
  return b.toStamp('fs_poi_lookout');
}

/** A cart train that the valley came down on. */
function carts(): StampV2 {
  const b = new StampBuilder(7, 5, S);
  each(b, 'tile.crushed_cart', [
    [0, 1],
    [3, 0],
    [6, 2],
  ]);
  b.object(1, 4, 'tile.crate').object(5, 4, 'tile.barrel').object(6, 0, 'tile.snow_rock_0');
  return b.toStamp('fs_poi_carts');
}

/** Both ends of a rope bridge, and none of the middle. */
function bridge(): StampV2 {
  const b = new StampBuilder(7, 5, S);
  each(b, 'tile.fence_post', [
    [0, 1],
    [0, 3],
    [6, 1],
    [6, 3],
  ]);
  b.object(1, 0, 'tile.snow_rock_1').object(5, 4, 'tile.snow_rock_0');
  b.rect(1, 2, 5, 1, Terrain.Ice);
  return b.toStamp('fs_poi_bridge');
}

/** An old camp, with the ice grown up round it. */
function iceCamp(): StampV2 {
  const b = new StampBuilder(7, 7, S);
  b.object(1, 1, 'tile.ice_wall').object(2, 1, 'tile.felt_tent').object(3, 1, 'tile.ice_wall');
  b.object(5, 2, 'tile.crate').object(0, 4, 'tile.ice_spire_1').object(6, 5, 'tile.ice_spire_0');
  return b.toStamp('fs_poi_ice_camp');
}

/** A sled that met a rock, and the rock. */
function brokenSled(): StampV2 {
  const b = new StampBuilder(5, 5, S);
  b.object(1, 1, 'tile.sled_rack').object(3, 1, 'tile.snow_rock_1');
  b.detail(2, 3, 'tile.tracks').detail(2, 4, 'tile.tracks');
  return b.toStamp('fs_poi_sled');
}

/** A hermit's house with a step before its door. `yard` is what they keep outside it. */
function hut(id: string, yard: readonly [number, number, string][]): StampV2 {
  const b = new StampBuilder(9, 7, S);
  b.rect(2, 4, 5, 2, Terrain.Court);
  abbeyHouse(b, 2, 0, 5, 4, 2, id);
  for (const [x, y, tile] of yard) b.object(x, y, tile);
  return b.toStamp(id);
}

/** The ice carver's back room: a walled yard behind the house, with a door in it that is kept shut. */
export const FS_CARVER_YARD = { w: 7, h: 6, door: { x: 3, y: 5 }, chest: { x: 3, y: 2 } } as const;
function carverYard(): StampV2 {
  const { w, h, door } = FS_CARVER_YARD;
  const b = new StampBuilder(w, h, Terrain.Court);
  for (let x = 0; x < w; x++) {
    b.object(x, 0, 'tile.wall_abbey_top');
    if (x !== door.x) b.object(x, h - 1, 'tile.wall_abbey');
  }
  for (let y = 1; y < h - 1; y++)
    b.object(0, y, 'tile.wall_abbey_top').object(w - 1, y, 'tile.wall_abbey_top');
  b.object(1, 1, 'tile.ice_spire_0').object(5, 1, 'tile.ice_spire_1');
  return b.toStamp('fs_poi_carver_yard');
}

/** The lost traveler's camp: swept snow, a dead fire and a flag tied to a sled rack. */
function lostCamp(): StampV2 {
  const b = new StampBuilder(7, 7, S);
  b.rect(1, 1, 5, 5, Terrain.Dirt);
  b.object(1, 0, 'tile.pine_logs').object(5, 0, 'tile.crate').object(0, 4, 'tile.snow_flags');
  return b.toStamp('fs_poi_lost_camp');
}

/** Five poles hung with chimes, each a different length. */
function chimes(): StampV2 {
  const b = new StampBuilder(7, 5, S);
  each(b, 'tile.bell_rack', [
    [0, 1],
    [2, 0],
    [4, 0],
    [6, 1],
  ]);
  b.rect(1, 2, 5, 2, Terrain.Court);
  return b.toStamp('fs_poi_chimes');
}

/** One tall stone in the middle of a ring of short ones: a shadow, and somewhere for it to fall. */
function shadowRing(): StampV2 {
  const b = new StampBuilder(7, 7, S);
  b.rect(1, 1, 5, 5, Terrain.Court);
  b.object(3, 1, 'tile.white_stone');
  each(b, 'tile.snow_rock_0', [
    [0, 3],
    [6, 3],
    [1, 6],
    [5, 6],
  ]);
  return b.toStamp('fs_poi_shadow');
}

/** Four cairns, each with one stone too many. */
function cairns(): StampV2 {
  const b = new StampBuilder(7, 7, S);
  each(b, 'tile.cairn', [
    [1, 1],
    [5, 1],
    [1, 5],
    [5, 5],
  ]);
  return b.toStamp('fs_poi_cairns');
}

/** A gate frozen shut between two walls of ice, with nothing behind it. */
function frozenLock(): StampV2 {
  const b = new StampBuilder(7, 5, S);
  for (const x of [0, 1, 5, 6]) b.object(x, 0, 'tile.ice_wall');
  b.object(2, 0, 'tile.wall_abbey').object(4, 0, 'tile.wall_abbey');
  b.object(3, 0, 'tile.wall_abbey_door');
  b.rect(2, 1, 3, 3, Terrain.Court);
  return b.toStamp('fs_poi_lock');
}

/** The echo wall: a flat face of rock, and a flat stone before it. */
function echoWall(): StampV2 {
  const b = new StampBuilder(9, 6, S);
  for (let x = 1; x < 8; x++) b.object(x, 0, 'tile.snow_cliff_top').object(x, 1, 'tile.snow_cliff');
  b.rect(3, 3, 3, 2, Terrain.Court);
  return b.toStamp('fs_poi_echo');
}

/** A rack of small bells beside the path, for practice. */
function bells(): StampV2 {
  const b = new StampBuilder(7, 5, S);
  each(b, 'tile.bell_rack', [
    [1, 0],
    [3, 0],
    [5, 0],
  ]);
  b.object(0, 3, 'tile.snow_flags');
  return b.toStamp('fs_poi_bells');
}

/** The warm stone: bare earth in the snow, and grass at the edge of it. */
function warmStone(): StampV2 {
  const b = new StampBuilder(5, 5, S);
  b.rect(1, 1, 3, 3, Terrain.Dirt);
  b.object(2, 1, 'tile.snow_rock_1');
  b.detail(1, 3, 'tile.flower_ochre_0').detail(3, 3, 'tile.flower_white_0');
  return b.toStamp('fs_poi_warm_stone');
}

/** Footprints that go out into the middle of the snow, and do not come back. */
function footprints(): StampV2 {
  const b = new StampBuilder(5, 7, S);
  for (let y = 3; y < 7; y++) b.detail(2, y, 'tile.tracks');
  return b.toStamp('fs_poi_footprints');
}

/** One flower, open, with the snow stood back from it. */
function flower(): StampV2 {
  const b = new StampBuilder(5, 5, S);
  b.detail(2, 1, 'tile.flower_rose_0');
  each(b, 'tile.snow_rock_0', [
    [0, 0],
    [4, 0],
  ]);
  return b.toStamp('fs_poi_flower');
}

/** The door in the glacier: a room cut in the ice, with one gate in its south wall. */
export const FS_ICE_ROOM = { w: 7, h: 6, gap: { x: 3, y: 4 }, chest: { x: 3, y: 2 } } as const;
function iceRoom(): StampV2 {
  const { w, h, gap } = FS_ICE_ROOM;
  const b = new StampBuilder(w, h, Terrain.Ice);
  for (let x = 0; x < w; x++) {
    b.object(x, 0, 'tile.ice_wall');
    if (x !== gap.x) b.object(x, gap.y, 'tile.ice_wall');
  }
  for (let y = 1; y < gap.y; y++) b.object(0, y, 'tile.ice_wall').object(w - 1, y, 'tile.ice_wall');
  return b.toStamp('fs_poi_ice_room');
}

/** The frozen falls: a curtain of ice down a rock, and a hollow behind it. */
function frozenFalls(): StampV2 {
  const b = new StampBuilder(9, 7, S);
  for (let x = 1; x < 8; x++) b.object(x, 0, 'tile.snow_cliff_top');
  for (const x of [1, 2, 6, 7]) b.object(x, 1, 'tile.snow_cliff').object(x, 2, 'tile.ice_wall');
  b.object(3, 1, 'tile.ice_wall').object(5, 1, 'tile.ice_wall');
  b.rect(3, 2, 3, 3, Terrain.Ice);
  return b.toStamp('fs_poi_falls');
}

/** A sealed shaft in the crags: an iron door laid in a square of old stone, snowed to its hinges. */
function sealedShaft(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.Slate);
  for (let x = 1; x < 4; x++) b.object(x, 1, 'tile.wall_dressed');
  for (const x of [1, 3]) b.object(x, 2, 'tile.wall_dressed');
  b.object(2, 2, 'tile.wall_dressed_shut');
  return b.toStamp('fs_sealed_shaft');
}

export const FS_POI_STAMPS: readonly StampV2[] = [
  shrine('fs_poi_shrine', 'tile.lantern_post'),
  shrine('fs_poi_wind_shrine', 'tile.snow_flags'),
  shrine('fs_poi_cairn', 'tile.cairn'),
  lookout(),
  carts(),
  bridge(),
  iceCamp(),
  brokenSled(),
  hut('fs_poi_monk_hut', [
    [0, 5, 'tile.pine_logs'],
    [8, 4, 'tile.barrel'],
  ]),
  hut('fs_poi_carver_hut', [
    [0, 5, 'tile.ice_spire_0'],
    [1, 3, 'tile.ice_spire_1'],
    [8, 5, 'tile.crate'],
  ]),
  hut('fs_poi_spring_hut', [
    [0, 5, 'tile.sign_post'],
    [8, 5, 'tile.pine_logs'],
  ]),
  carverYard(),
  lostCamp(),
  chimes(),
  shadowRing(),
  cairns(),
  frozenLock(),
  echoWall(),
  bells(),
  warmStone(),
  footprints(),
  flower(),
  iceRoom(),
  frozenFalls(),
  sealedShaft(),
];
