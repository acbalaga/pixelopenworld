import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { each } from './ironvale';
import { tarHouse } from './stiltwater';

/*
 * Sunken Mire's smaller stamps (POW-M9-02, regions/05-sunken-mire sections 2 and 4 to 7): the three
 * small settlements, the Weir and the closed yard past it, the bell tower's island, the dungeons'
 * fronts, the straight ruins' rows, the Last Posts, the arrivals and the far sights. The dungeons
 * behind the fronts are POW-M9-03 part A (`dungeons/sunkenMire`).
 */

type Xy = readonly [number, number];

/** A lamp on a pole beside the Duckwalk. */
function duckLamp(): StampV2 {
  const b = new StampBuilder(1, 1, Terrain.Deck);
  b.object(0, 0, 'tile.lamp_pole');
  return b.toStamp('duck_lamp');
}

export const LOWLIGHT_SIZE = { w: 28, h: 24 } as const;
export const LOWLIGHT_STONE = { x: 13, y: 17 } as const;
/** Lowlight's fishing spots, off the jetty, in stamp tiles. */
export const LOWLIGHT_FISHING: readonly Xy[] = [
  [9, 20],
  [18, 19],
];

/** Lowlight: lamp-makers and eel fishers. Three houses, the drying frames, and a jetty of lamps. */
function lowlight(): StampV2 {
  const { w, h } = LOWLIGHT_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(0, 8, w, 6, Terrain.Deck);
  b.rect(2, 2, 24, 7, Terrain.Deck);
  b.rect(0, 14, w, h - 14, Terrain.BlackWater);
  b.rect(11, 14, 5, 8, Terrain.Deck);
  tarHouse(b, 3, 3, 7, 5, 3, 'lamp-maker');
  tarHouse(b, 11, 3, 6, 5, 2, 'eel loft');
  tarHouse(b, 18, 3, 7, 5, 4, "fisher's house");
  b.place('fixture.waystone', LOWLIGHT_STONE.x, LOWLIGHT_STONE.y);
  b.place('fixture.rest_point', 4, 11);
  each(b, 'tile.lamp_pole', [
    [2, 12],
    [7, 12],
    [20, 12],
    [25, 12],
    [11, 20],
    [15, 20],
  ]);
  each(b, 'tile.rack_fish', [
    [20, 9],
    [22, 9],
    [24, 9],
  ]);
  each(b, 'tile.eel_trap', [
    [17, 13],
    [23, 13],
  ]);
  // The hatch down to the eel works (dungeons/sunkenMireMinis `mm8`).
  b.object(7, 10, 'tile.barrel').object(9, 10, 'tile.eel_trap');
  b.object(9, 9, 'tile.jars').object(1, 9, 'tile.sign_post').object(20, 17, 'tile.punt');
  for (const [x, y] of [
    [3, 17],
    [6, 21],
    [24, 20],
    [8, 16],
  ] as const)
    b.detail(x, y, 'tile.lilypad');
  return b.toStamp('lowlight');
}

export const PEATCUT_SIZE = { w: 26, h: 24 } as const;
export const PEATCUT_STONE = { x: 10, y: 11 } as const;

/** Peatcut: a cutters' camp of drying stacks and one warm hut, the kiln at its middle. */
function peatcut(): StampV2 {
  const { w, h } = PEATCUT_SIZE;
  const b = new StampBuilder(w, h, Terrain.Peat);
  // The working face along the north, where the peat comes from.
  for (let x = 0; x < w; x++) b.object(x, 0, 'tile.peat_face');
  for (const x of [0, 1, 2, 22, 23, 24, 25]) b.object(x, 1, 'tile.peat_face');
  b.rect(14, 9, 12, 4, Terrain.Deck);
  tarHouse(b, 15, 3, 8, 5, 3, 'warm hut');
  b.object(6, 9, 'tile.peat_kiln');
  b.place('fixture.waystone', PEATCUT_STONE.x, PEATCUT_STONE.y);
  b.place('fixture.rest_point', 13, 7);
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 7; k++)
      if ((row + k) % 5 !== 4) b.object(2 + k * 3, 15 + row * 3, 'tile.peat_stack');
  b.object(23, 8, 'tile.log_pile').object(13, 13, 'tile.sign_post');
  each(b, 'tile.lamp_pole', [
    [24, 8],
    [3, 6],
  ]);
  b.object(4, 11, 'tile.crate').object(3, 12, 'tile.barrel');
  return b.toStamp('peatcut');
}

export const HALFWAY_SIZE = { w: 24, h: 22 } as const;
export const HALFWAY_STONE = { x: 18, y: 13 } as const;
/** The door of the hall's upper floor, in stamp tiles. */
export const HALFWAY_LOFT = { x: 19, y: 6 } as const;

/** Halfway House: the Stiltwalkers' hall, over the water at the south road's end. No lamp outside. */
function halfwayHouse(): StampV2 {
  const { w, h } = HALFWAY_SIZE;
  const b = new StampBuilder(w, h, Terrain.BlackWater);
  b.rect(2, 2, 20, 14, Terrain.Deck);
  b.rect(10, 0, 4, 3, Terrain.Deck);
  tarHouse(b, 4, 4, 13, 7, 6, 'halfway house');
  b.place('fixture.waystone', HALFWAY_STONE.x, HALFWAY_STONE.y);
  b.place('fixture.rest_point', 5, 13);
  each(b, 'tile.lamp_dark', [
    [9, 3],
    [15, 14],
  ]);
  // The Stiltwalkers' post, and the stair up to the hall's upper floor: a room behind the east wall
  // with its own door (POW-M9-03 part B).
  b.place('fixture.guild_hall_stiltwalkers', 14, 13);
  for (let x = 17; x <= 21; x++) {
    b.object(x, 2, 'tile.wall_tar');
    if (x !== HALFWAY_LOFT.x) b.object(x, 6, 'tile.wall_tar');
  }
  for (let y = 3; y <= 5; y++) b.object(17, y, 'tile.wall_tar').object(21, y, 'tile.wall_tar');
  b.place('fixture.sm_hall_loft_door', HALFWAY_LOFT.x, HALFWAY_LOFT.y);
  b.place('fixture.alchemy_table', 18, 3);
  b.place('fixture.sm_loft_chest', 20, 3);
  b.object(20, 5, 'tile.jars').object(19, 9, 'tile.crate').object(20, 9, 'tile.crate');
  b.object(6, 18, 'tile.punt');
  for (let x = 3; x < 21; x++) if (x < 9 || x > 14) b.object(x, 15, 'tile.rope_h');
  return b.toStamp('halfway_house');
}

export const WEIR_SIZE = { w: 32, h: 26 } as const;
export const WEIR_STONE = { x: 21, y: 21 } as const;
/** The wheel on the gatehouse, in stamp tiles, and the tile of the shut way north. */
export const WEIR_WHEEL = { x: 9, y: 8 } as const;
export const WEIR_DOOR = { x: 16, y: 14 } as const;
/** The old culvert's grate and the drover's ford's bar, in stamp tiles. Shut until POW-M9-03. */
export const WEIR_CULVERT = { x: 28, y: 14 } as const;
export const WEIR_HEIGHT = 9;

/**
 * The Weir's south face (section 8): a wall across the pass with the gatehouse in the middle of it,
 * two sluices running, and steps up from the Duckwalk. Its door is the pass dungeon's (POW-M9-03).
 */
function weirFront(): StampV2 {
  const { w, h } = WEIR_SIZE;
  const b = new StampBuilder(w, h, Terrain.Slate);
  for (let x = 0; x < w; x++) {
    b.object(x, 10, 'tile.wall_weir_top');
    for (let y = 11; y <= 14; y++) b.object(x, y, 'tile.wall_weir');
  }
  // The gatehouse: nine tiles tall over the wall.
  b.claim(6, 6, 7, 9, 'gatehouse');
  for (let x = 6; x <= 12; x++) {
    b.object(x, 6, 'tile.wall_weir_top');
    for (let y = 7; y <= 14; y++)
      b.object(x, y, y === 12 && x % 2 === 1 ? 'tile.wall_weir_glass' : 'tile.wall_weir');
  }
  b.object(WEIR_WHEEL.x, WEIR_WHEEL.y + 2, 'tile.weir_wheel');
  // Two sluices running, into a pool either side of the steps.
  for (const x of [3, 4, 22, 23]) {
    b.object(x, 12, 'tile.weir_gate');
    b.object(x, 13, 'tile.weir_fall').object(x, 14, 'tile.weir_fall');
  }
  b.rect(0, 15, 12, 7, Terrain.BlackWater);
  b.rect(20, 15, 7, 4, Terrain.BlackWater);
  b.rect(12, 15, 8, h - 15, Terrain.Cobble);
  b.rect(20, 19, 8, 5, Terrain.Cobble);
  // The gatehouse door and the old culvert's grate, open (POW-M9-03 part A).
  for (const d of [WEIR_DOOR, WEIR_CULVERT]) b.ground(d.x, d.y, Terrain.Slate).clear(d.x, d.y);
  b.place('fixture.waystone', WEIR_STONE.x, WEIR_STONE.y);
  b.place('fixture.rest_point', 25, 22);
  each(b, 'tile.lamp_pole', [
    [12, 16],
    [19, 16],
    [19, 24],
  ]);
  b.object(13, 23, 'tile.sign_post');
  // Behind the wall, the hatch the Weir comes out by, and the dry road north: rock either side.
  each(b, 'tile.wall_dressed', [
    [14, 4],
    [15, 4],
    [16, 4],
    [14, 5],
    [16, 5],
  ]);
  for (let y = 0; y < 10; y++)
    for (const x of [0, 1, 2, 3, 28, 29, 30, 31]) b.object(x, y, 'tile.rock');
  return b.toStamp('weir_front');
}

export const BELL_ISLE_SIZE = { w: 28, h: 28 } as const;
export const BELL_STONE = { x: 17, y: 17 } as const;
/** The top of the bell tower, in stamp tiles, and how tall it stands. */
export const BELL_TOWER = { x: 13, y: 5 } as const;
export const BELL_TOWER_HEIGHT = 10;
/** Where a diver goes down beside the island, and where one comes up on it. */
export const BELL_DIVE = { out: { x: 25, y: 24 }, in: { x: 9, y: 18 } } as const;

/**
 * The drowned bell tower: a scrap of ground in a wide ring of bad water. A diver comes up inside the
 * ring, stilts walk over it, and anyone in waxed waders can wade.
 */
function bellIsle(): StampV2 {
  const { w, h } = BELL_ISLE_SIZE;
  const b = new StampBuilder(w, h);
  const cx = 13.5;
  const cy = 15;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - cx) / 1.1, y - cy);
      if (d <= 6) b.ground(x, y, Terrain.Slate);
      else if (d <= 12) b.ground(x, y, Terrain.Murk);
    }
  for (let k = 0; k < BELL_TOWER_HEIGHT; k++)
    for (const [dx, side] of [
      [0, 'l'],
      [1, 'r'],
    ] as const) {
      const y = BELL_TOWER.y + k;
      const tile =
        k === 0
          ? 'bell_cap'
          : k === 1
            ? 'bell_belfry'
            : k === BELL_TOWER_HEIGHT - 1
              ? 'bell_foot'
              : `bell_shaft_${side}`;
      b.object(BELL_TOWER.x + dx, y, `tile.${tile}`);
    }
  b.place('fixture.waystone', BELL_STONE.x, BELL_STONE.y);
  b.place('fixture.rest_point', 11, 19);
  each(b, 'tile.rock', [
    [10, 12],
    [18, 13],
    [16, 20],
  ]);
  for (const [x, y] of [
    [12, 17],
    [15, 16],
    [14, 19],
  ] as const)
    b.detail(x, y, `tile.rubble_${(x + y) % 2}`);
  // The landing a diver leaves from, outside the ring.
  b.rect(BELL_DIVE.out.x - 1, BELL_DIVE.out.y - 1, 3, 3, Terrain.Wade);
  b.ground(BELL_DIVE.in.x, BELL_DIVE.in.y, Terrain.Wade);
  b.ground(BELL_DIVE.in.x + 1, BELL_DIVE.in.y, Terrain.Wade);
  return b.toStamp('bell_isle');
}

/** The Still's front: a sunk works, two of its coppers still standing, bad water at the door. */
function stillFront(): StampV2 {
  const b = new StampBuilder(20, 16, Terrain.Peat);
  tarHouse(b, 3, 3, 14, 6, 6, 'the still');
  // The front door, off its hinges (POW-M9-03 part A).
  b.clear(9, 8);
  b.rect(1, 10, 6, 4, Terrain.Murk).rect(13, 11, 6, 3, Terrain.Murk);
  each(b, 'tile.still', [
    [2, 8],
    [18, 8],
  ]);
  each(b, 'tile.white_stake', [
    [7, 10],
    [12, 11],
    [7, 14],
  ]);
  b.object(11, 10, 'tile.jars').object(16, 10, 'tile.barrel').object(10, 14, 'tile.lamp_dark');
  return b.toStamp('still_front');
}

/** The Bog Court's front: the top of a pediment, and steps that go down into the peat. */
function courtFront(): StampV2 {
  const b = new StampBuilder(20, 14, Terrain.Peat);
  for (let x = 3; x <= 16; x++) {
    b.object(x, 2, 'tile.wall_weir_top');
    b.object(x, 3, 'tile.wall_weir').object(x, 4, 'tile.wall_weir');
  }
  for (const x of [3, 6, 13, 16]) b.object(x, 5, 'tile.wall_stone_post');
  b.rect(8, 5, 4, 5, Terrain.Slate);
  // One leaf of the door has gone; the way down is behind it (POW-M9-03 part A).
  b.object(10, 4, 'tile.wall_dressed_shut');
  b.ground(9, 4, Terrain.Slate).clear(9, 4);
  each(b, 'tile.row_ruin', [
    [1, 8],
    [18, 7],
  ]);
  each(b, 'tile.lamp_dark', [
    [7, 9],
    [12, 9],
  ]);
  return b.toStamp('court_front');
}

/** The Quiet Rows' front: an aisle of cupboards that goes down, and a hatch sealed with iron. */
function rowsFront(): StampV2 {
  const b = new StampBuilder(24, 20, Terrain.Slate);
  for (const y of [3, 7, 11, 15])
    for (let x = 2; x < 22; x += 2)
      if (x < 9 || x > 13) b.object(x, y, `tile.row_cabinet_${(x + y) % 4 === 0 ? 1 : 0}`);
  for (const y of [1, 5, 9, 13, 17])
    for (let x = 0; x < 24; x++) b.overhead(x, y, 'tile.root_bundle_h');
  // The iron door stands a leaf open (POW-M9-03 part A).
  b.object(12, 2, 'tile.iron_door_r');
  b.ground(11, 2, Terrain.Slate).clear(11, 2);
  for (const x of [9, 10, 13]) b.object(x, 2, 'tile.wall_weir');
  b.object(14, 2, 'tile.wall_weir');
  return b.toStamp('rows_front');
}

/** Rows of the straight ruins out in the reeds. Two cuts, so no two chunks match end to end. */
function straightRows(id: string, w: number, h: number, seed: number): StampV2 {
  const b = new StampBuilder(w, h);
  for (let y = 1; y < h; y += 4)
    for (let x = 1; x < w; x += 2) {
      const k = (Math.imul(x + seed, 73856093) ^ Math.imul(y + seed, 19349663)) >>> 6;
      if (k % 7 === 0) continue;
      b.ground(x, y, Terrain.Slate);
      b.object(x, y, k % 5 === 0 ? 'tile.row_ruin' : `tile.row_cabinet_${k % 2}`);
    }
  for (let y = 3; y < h; y += 8) for (let x = 0; x < w; x++) b.overhead(x, y, 'tile.root_bundle_h');
  // A Row Sentry keeps each. The rows leave no open ground for the baker to put one on (POW-M9-27).
  const mid = w >> 1;
  b.place('spawner.zc_d_row_sentry', mid, 11).place('spawner.zc_n_row_sentry', mid, 11);
  return b.toStamp(id);
}

export const LAST_POSTS_SIZE = { w: 30, h: 18 } as const;

/** The Last Posts: a hermit's hut, and a line of posts and planks that stops where the land does. */
function lastPosts(): StampV2 {
  const { w, h } = LAST_POSTS_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(17, 5, 11, 9, Terrain.Deck);
  tarHouse(b, 20, 5, 7, 5, 3, "hermit's hut");
  b.place('fixture.rest_point', 19, 12);
  for (let x = 1; x < 17; x++) if (x % 5 !== 3) b.ground(x, 11, Terrain.Deck);
  each(b, 'tile.reed_pole', [
    [2, 10],
    [7, 12],
    [12, 10],
  ]);
  b.object(18, 6, 'tile.jars').object(27, 11, 'tile.lamp_pole').object(17, 13, 'tile.eel_trap');
  return b.toStamp('last_posts');
}

/** The causeway's end, from Whisperwood: old stones, the first lamp, and the boards beyond. */
export const CAUSEWAY_END = { w: 24, h: 13 } as const;
function causewayEnd(): StampV2 {
  const { w, h } = CAUSEWAY_END;
  const b = new StampBuilder(w, h);
  b.rect(6, 4, w - 6, 5, Terrain.Cobble);
  b.rect(0, 5, 6, 3, Terrain.Deck);
  for (let x = 8; x < w; x += 5)
    b.object(x, 3, 'tile.wall_stone_post').object(x, 9, 'tile.wall_stone_post');
  b.object(6, 3, 'tile.lamp_pole').object(6, 9, 'tile.sign_post');
  b.place('fixture.rest_point', 12, 7);
  b.wall(w - 1, 1, w - 1, 11, [5]);
  return b.toStamp('causeway_end');
}

/** The Reedwalk's end: the last pole, and nothing but water after it. */
function reedwalkEnd(): StampV2 {
  const b = new StampBuilder(14, 9);
  b.rect(8, 3, 6, 3, Terrain.Dirt);
  b.object(8, 2, 'tile.reed_pole').object(12, 6, 'tile.reed_pole');
  b.object(9, 6, 'tile.lamp_dark');
  b.rect(0, 2, 8, 5, Terrain.Wade);
  b.object(3, 2, 'tile.reed_pole').object(4, 7, 'tile.reed_pole');
  b.wall(13, 1, 13, 7, [3]);
  return b.toStamp('reedwalk_end');
}

/** The boat landing below Lowlight: a jetty out over the sea, and a post with a lamp. */
export const LANDING_SIZE = { w: 14, h: 20 } as const;
function boatLanding(): StampV2 {
  const { w, h } = LANDING_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(0, 0, w, 6, Terrain.Deck);
  b.rect(5, 6, 4, 14, Terrain.Deck);
  b.rect(0, 6, 5, 14, Terrain.Water).rect(9, 6, 5, 14, Terrain.Water);
  each(b, 'tile.lamp_pole', [
    [1, 4],
    [12, 4],
  ]);
  for (const y of [9, 14]) b.object(4, y, 'tile.fence_post').object(9, y, 'tile.fence_post');
  b.object(12, 1, 'tile.crate').object(2, 1, 'tile.barrel').object(11, 12, 'tile.punt');
  b.place('fixture.rest_point', 3, 3);
  return b.toStamp('mire_landing');
}

/** The spur at Driftwood Cove where the Mire's punt ties up (Whisperwood's side of the landing). */
function covePunt(): StampV2 {
  const b = new StampBuilder(7, 3);
  b.rect(2, 1, 5, 1, Terrain.Deck);
  b.object(4, 0, 'tile.lamp_pole').object(1, 2, 'tile.punt');
  return b.toStamp('cove_punt');
}

/** The closed yard past the Weir, on the dry road. All three ways north end here until the Glass Desert. */
function desertYard(): StampV2 {
  const b = new StampBuilder(16, 10, Terrain.Slate);
  // One gap, north: the way out to the Glass Desert (POW-M9-06).
  b.wall(0, 0, 15, 0, [7]);
  b.wall(0, 0, 0, 9);
  b.wall(15, 0, 15, 9);
  b.object(4, 1, 'tile.board').object(11, 1, 'tile.board');
  b.object(3, 4, 'tile.crate').object(12, 5, 'tile.barrel').object(8, 5, 'tile.lamp_dark');
  return b.toStamp('desert_yard');
}

/** The drover's ford (POW-M9-06): a gap in the rock, black water through it, and hoof marks going in. */
function droversFord(): StampV2 {
  const b = new StampBuilder(13, 8, Terrain.Slate);
  for (let x = 0; x < 13; x++)
    for (let y = 0; y < 4; y++) if (x < 5 || x > 7) b.object(x, y, 'tile.rock');
  b.rect(5, 0, 3, 6, Terrain.Murk);
  b.object(3, 5, 'tile.lamp_dark').object(9, 5, 'tile.sign_post').object(10, 6, 'tile.fodder');
  return b.toStamp('drovers_ford');
}

/** One far sight as a stamp: the tile is dressing, out of reach. */
const sight = (id: string, tile: string, water = false): StampV2 => {
  const b = new StampBuilder(1, 1, water ? Terrain.BlackWater : Terrain.None);
  b.object(0, 0, tile);
  return b.toStamp(id);
};

export const SUNKEN_MIRE_STAMPS: readonly StampV2[] = [
  duckLamp(),
  lowlight(),
  peatcut(),
  halfwayHouse(),
  weirFront(),
  bellIsle(),
  stillFront(),
  courtFront(),
  rowsFront(),
  straightRows('straight_rows_a', 27, 22, 3),
  straightRows('straight_rows_b', 19, 26, 11),
  straightRows('straight_rows_c', 13, 14, 29),
  lastPosts(),
  causewayEnd(),
  reedwalkEnd(),
  boatLanding(),
  covePunt(),
  desertYard(),
  droversFord(),
  sight('mire_far_stones', 'tile.far_stones'),
  sight('mire_far_glass', 'tile.far_glass'),
  sight('mire_far_shapes', 'tile.far_shapes'),
];
