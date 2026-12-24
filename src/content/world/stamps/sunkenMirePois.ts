import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { each } from './ironvale';
import { tarHouse } from './stiltwater';

/*
 * Sunken Mire's places of interest (POW-M9-03 part B, regions/05-sunken-mire section 12): small
 * stamps the region spec drops on the map, built from the tiles the region already draws. Each
 * stamp's open middle is where its place of interest stands. A place inside a settlement, or on the
 * bell tower's island, has no stamp of its own.
 */

/** A shrine that has leaned over: a white stone, two reed poles, a floor of slate. */
function shrine(id: string, pole: string): StampV2 {
  const b = new StampBuilder(5, 5);
  b.rect(1, 1, 3, 3, Terrain.Slate);
  b.object(2, 0, 'tile.white_stone').object(0, 1, pole).object(4, 2, pole);
  b.detail(1, 3, 'tile.rubble_0').detail(3, 1, 'tile.rubble_1');
  return b.toStamp(id);
}

/** The empty shrine in the reeds: a ring of poles round a slab, with a place for something on it. */
function reedShrine(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(2, 2, 3, 3, Terrain.Slate);
  each(b, 'tile.reed_pole', [
    [0, 1],
    [3, 0],
    [6, 1],
    [0, 5],
    [6, 5],
  ]);
  return b.toStamp('sm_poi_reed_shrine');
}

/** A look-out: a raised deck with a dark lamp at its corner. */
function lookout(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.rect(1, 1, 3, 3, Terrain.Deck);
  b.object(1, 0, 'tile.lamp_dark').object(4, 1, 'tile.crate');
  return b.toStamp('sm_poi_lookout');
}

/** A sunk punt fleet, nose to tail. */
function punts(): StampV2 {
  const b = new StampBuilder(7, 5);
  each(b, 'tile.punt', [
    [0, 0],
    [3, 0],
    [6, 1],
    [1, 4],
    [5, 4],
  ]);
  b.object(0, 2, 'tile.eel_trap');
  return b.toStamp('sm_poi_punts');
}

/** A cart gone into the peat to its axles, with its load still on. */
function cart(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.Peat);
  b.object(1, 1, 'tile.crate').object(2, 1, 'tile.crate').object(3, 1, 'tile.barrel');
  b.object(0, 3, 'tile.log_pile').object(4, 0, 'tile.peat_stack');
  return b.toStamp('sm_poi_cart');
}

/** The roof of a drowned chapel, with its bell still under it. */
function chapel(): StampV2 {
  const b = new StampBuilder(7, 5);
  for (let x = 1; x < 6; x++) b.object(x, 0, 'tile.wall_weir_top');
  b.object(1, 1, 'tile.wall_weir').object(5, 1, 'tile.wall_weir');
  b.rect(2, 1, 3, 3, Terrain.Slate);
  b.detail(0, 3, 'tile.rubble_0').detail(6, 2, 'tile.rubble_1');
  return b.toStamp('sm_poi_chapel');
}

/** One arch of the old causeway, standing by itself. */
function arch(): StampV2 {
  const b = new StampBuilder(7, 5);
  each(b, 'tile.wall_stone_post', [
    [0, 1],
    [6, 1],
    [0, 3],
    [6, 3],
  ]);
  b.rect(1, 1, 5, 3, Terrain.Cobble);
  b.detail(2, 3, 'tile.rubble_1').detail(5, 1, 'tile.rubble_0');
  return b.toStamp('sm_poi_arch');
}

/** A hermit's hut with a step before its door. `yard` is what they keep outside it. */
function hut(id: string, yard: readonly [number, number, string][]): StampV2 {
  const b = new StampBuilder(9, 7);
  b.rect(1, 4, 7, 3, Terrain.Deck);
  tarHouse(b, 2, 0, 5, 4, 2, id);
  for (const [x, y, tile] of yard) b.object(x, y, tile);
  return b.toStamp(id);
}

/** A row of three marked posts, each at its own height. */
function gauges(): StampV2 {
  const b = new StampBuilder(7, 5);
  each(b, 'tile.white_stake', [
    [1, 1],
    [3, 0],
    [5, 1],
  ]);
  b.rect(1, 2, 5, 2, Terrain.Deck);
  return b.toStamp('sm_poi_gauges');
}

/** Five lamps on one deck, four of them out. */
function lampOrder(): StampV2 {
  const b = new StampBuilder(7, 5);
  b.rect(1, 1, 5, 3, Terrain.Deck);
  each(b, 'tile.lamp_dark', [
    [0, 0],
    [6, 0],
    [0, 4],
    [6, 4],
  ]);
  b.object(3, 0, 'tile.lamp_pole');
  return b.toStamp('sm_poi_lamp_order');
}

/** Flat stones in a line that shift when stepped on. */
function stones(): StampV2 {
  const b = new StampBuilder(7, 5);
  for (const [x, y] of [
    [1, 2],
    [3, 1],
    [5, 2],
    [3, 3],
  ] as const)
    b.ground(x, y, Terrain.Slate);
  b.object(0, 0, 'tile.rock').object(6, 4, 'tile.rock');
  return b.toStamp('sm_poi_stones');
}

/** The reed organ: a rank of poles, short to tall. */
function organ(): StampV2 {
  const b = new StampBuilder(7, 5);
  for (let x = 1; x < 6; x++) b.object(x, 0, 'tile.reed_pole');
  b.object(0, 1, 'tile.jars').object(6, 1, 'tile.jars');
  b.rect(1, 2, 5, 2, Terrain.Deck);
  return b.toStamp('sm_poi_organ');
}

/** A gate between two posts, with nothing on either side of it. */
function gate(): StampV2 {
  const b = new StampBuilder(7, 6);
  b.object(1, 1, 'tile.wall_stone_post').object(5, 1, 'tile.wall_stone_post');
  b.object(2, 1, 'tile.wall_dressed').object(4, 1, 'tile.wall_dressed');
  b.object(3, 1, 'tile.wall_dressed_shut');
  b.rect(2, 2, 3, 3, Terrain.Slate);
  return b.toStamp('sm_poi_gate');
}

/** The counting floor's four plates stand on this: slate, a stone at each corner. */
function countingFloor(): StampV2 {
  const b = new StampBuilder(7, 7, Terrain.Slate);
  each(b, 'tile.white_stone', [
    [0, 0],
    [6, 0],
    [0, 6],
    [6, 6],
  ]);
  return b.toStamp('sm_poi_counting_floor');
}

/** The dry circle: bare earth in the marsh, a ring of short stakes. */
function dryCircle(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(1, 1, 5, 5, Terrain.Dirt);
  each(b, 'tile.white_stake', [
    [3, 0],
    [0, 3],
    [6, 3],
    [1, 6],
    [5, 6],
  ]);
  return b.toStamp('sm_poi_dry_circle');
}

/** A shut door up on stilts, and no house. */
function stiltDoor(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.object(2, 0, 'tile.wall_dressed_shut');
  b.object(1, 0, 'tile.reed_pole').object(3, 0, 'tile.reed_pole');
  b.rect(1, 1, 3, 3, Terrain.Deck);
  return b.toStamp('sm_poi_stilt_door');
}

/** A flat stone with a very regular frog on it. */
function frogStone(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.object(2, 1, 'tile.stump');
  b.detail(1, 3, 'tile.lilypad').detail(3, 3, 'tile.lilypad').detail(4, 1, 'tile.lilypad');
  return b.toStamp('sm_poi_frog');
}

/** One lit lamp, a long way from any walk. */
function loneLamp(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.rect(1, 1, 3, 3, Terrain.Deck);
  b.object(2, 0, 'tile.lamp_pole');
  return b.toStamp('sm_poi_lone_lamp');
}

/** A sealed shaft in the straight ruins: an iron door laid flat in a square of dressed stone. */
function sealedShaft(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.Slate);
  for (let x = 1; x < 4; x++) b.object(x, 1, 'tile.wall_dressed');
  for (const x of [1, 3]) b.object(x, 2, 'tile.wall_dressed');
  b.object(2, 2, 'tile.wall_dressed_shut');
  return b.toStamp('sm_sealed_shaft');
}

/** The counting floor's yard: a ring of dressed stone with one gap in its south wall. */
export const SM_YARD = { w: 7, h: 5, gap: { x: 3, y: 4 }, chest: { x: 3, y: 2 } } as const;
function yard(): StampV2 {
  const b = new StampBuilder(SM_YARD.w, SM_YARD.h, Terrain.Slate);
  for (let x = 0; x < SM_YARD.w; x++) {
    b.object(x, 0, 'tile.wall_dressed');
    if (x !== SM_YARD.gap.x) b.object(x, SM_YARD.h - 1, 'tile.wall_dressed');
  }
  for (let y = 1; y < SM_YARD.h - 1; y++)
    b.object(0, y, 'tile.wall_dressed').object(SM_YARD.w - 1, y, 'tile.wall_dressed');
  return b.toStamp('sm_poi_yard');
}

/** The lost traveler's camp: a dry patch, a crate and a pole with nothing on it. */
function lostCamp(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(1, 1, 5, 5, Terrain.Dirt);
  b.object(1, 0, 'tile.log_pile').object(5, 0, 'tile.crate').object(0, 4, 'tile.reed_pole');
  return b.toStamp('sm_poi_lost_camp');
}

export const SM_POI_STAMPS: readonly StampV2[] = [
  shrine('sm_poi_shrine', 'tile.reed_pole'),
  shrine('sm_poi_cairn', 'tile.white_stake'),
  reedShrine(),
  lookout(),
  punts(),
  cart(),
  chapel(),
  arch(),
  hut('sm_poi_frog_hut', [
    [0, 5, 'tile.jars'],
    [8, 5, 'tile.jars'],
    [8, 3, 'tile.eel_trap'],
  ]),
  hut('sm_poi_map_hut', [
    [0, 5, 'tile.board'],
    [8, 5, 'tile.crate'],
  ]),
  gauges(),
  lampOrder(),
  stones(),
  organ(),
  gate(),
  countingFloor(),
  dryCircle(),
  stiltDoor(),
  frogStone(),
  loneLamp(),
  sealedShaft(),
  yard(),
  lostCamp(),
];
