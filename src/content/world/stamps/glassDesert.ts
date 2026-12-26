import type { StampV2 } from '../../../sim/world/stamp';
import { CAMP_SIZE, CAMP_WELL } from '../camps';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { each } from './ironvale';
import { MIRAGE_STAMPS, wide } from './mirage';

/*
 * The Glass Desert's smaller stamps (POW-M9-06, regions/07): the three wells the caravan goes round,
 * the oasis pools, Lantern Steps, Saltcamp and the Folded Map's hall, the buried tower, rests on the
 * Drover's Line, the dungeons' fronts and the ways in. The dungeons behind the fronts come with
 * POW-M9-07, so their doors are shut.
 */

const CLIFF = 'tile.red_cliff';
const CLIFF_TOP = 'tile.red_cliff_top';

/** Cliff over a rectangle: a face two rows deep along its foot, tops above it. */
function cliff(b: StampBuilder, x: number, y: number, w: number, h: number): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      b.ground(x + i, y + j, Terrain.RedFloor);
      b.object(x + i, y + j, j >= h - 2 ? CLIFF : CLIFF_TOP);
    }
}

function palm(b: StampBuilder, x: number, y: number): void {
  const v = (x + y) & 1;
  b.object(x, y, `tile.ironpalm_${v}_trunk`).overhead(x, y, `tile.ironpalm_${v}_canopy`);
}

/** A rounded patch of ground. */
function patch(
  b: StampBuilder,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  ground: number,
): void {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(b.h - 1, cy + ry); y++)
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(b.w - 1, cx + rx); x++) {
      const wob = ((Math.imul(x, 7919) ^ Math.imul(y, 104729)) & 3) * 0.05;
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) + wob <= 1) b.ground(x, y, ground);
    }
}

// ---- The wells

/**
 * A well on the Drover's Line. It is a stopping place when the caravan is elsewhere: the well, palms, a
 * bedroll under a sail. The city's gate and its ring of wagons stand on the packed ground at the back
 * when it is here (`camps`); that ground is kept clear.
 */
function well(id: string, deco: (b: StampBuilder) => void): StampV2 {
  const { w, h } = CAMP_SIZE;
  const b = new StampBuilder(w, h);
  patch(b, 20, 15, 19, 14, Terrain.Dune);
  patch(b, 19, 13, 16, 10, Terrain.Drove);
  patch(b, CAMP_WELL.x, CAMP_WELL.y, 6, 4, Terrain.Grass);
  b.place('fixture.gd_well', CAMP_WELL.x, CAMP_WELL.y);
  b.place('node.fishing_well', CAMP_WELL.x + 2, CAMP_WELL.y + 1);
  b.place('fixture.rest_point', 13, 20);
  b.place('fixture.gd_sail_shade', 13, 19);
  b.object(10, 21, 'tile.sail_post').object(16, 21, 'tile.sail_post');
  b.overhead(13, 20, 'tile.sail_0');
  b.object(18, 23, 'tile.water_jars').object(30, 22, 'tile.sign_post');
  for (const [x, y] of [
    [28, 17],
    [29, 21],
    [20, 21],
    [7, 18],
    [33, 18],
  ] as const)
    palm(b, x, y);
  each(b, 'tile.stump', [
    [18, 17],
    [15, 17],
  ]);
  // Where the wagons have stood every week for longer than anyone has counted.
  for (const [x, y] of [
    [9, 13],
    [16, 11],
    [23, 11],
    [28, 13],
  ] as const)
    b.detail(x, y, 'tile.sand_tracks');
  deco(b);
  return b.toStamp(id);
}

/** Two pools under palms: the oasis between South Well and the dunes. */
function oasis(id: string, flip: boolean): StampV2 {
  const w = 28;
  const h = 22;
  const b = new StampBuilder(w, h);
  const m = (x: number): number => (flip ? w - 1 - x : x);
  patch(b, 13.5, 10.5, 13.5, 10, Terrain.Grass);
  patch(b, m(11), 9, 6, 4, Terrain.Water);
  patch(b, m(18), 13, 5, 3, Terrain.Water);
  const [px, py] = [m(11), 14];
  b.ground(px, py, Terrain.Grass).place('node.fishing_well', px, py);
  for (const [x, y] of [
    [4, 6],
    [6, 14],
    [17, 5],
    [22, 7],
    [24, 14],
    [12, 18],
    [20, 18],
    [8, 3],
  ] as const) {
    b.ground(m(x), y, Terrain.Grass);
    palm(b, m(x), y);
  }
  for (const [x, y] of [
    [3, 10],
    [15, 17],
    [23, 11],
    [9, 17],
  ] as const)
    b.detail(m(x), y, 'tile.silk_grass_wild');
  b.place('fixture.gd_sail_shade', m(14), 17);
  return b.toStamp(id);
}

// ---- Settlements

export const LANTERN_STEPS_SIZE = { w: 30, h: 28 } as const;
export const LANTERN_STEPS_STONE = { x: 15, y: 20 } as const;

/** Lantern Steps: two terraces of rooms cut into the shade cliffs, lamps on every sill. */
function lanternSteps(): StampV2 {
  const { w, h } = LANTERN_STEPS_SIZE;
  const b = new StampBuilder(w, h, Terrain.RedFloor);
  cliff(b, 0, 0, w, 7);
  // The upper row, and the terrace before it.
  b.rect(2, 7, w - 4, 3, Terrain.OldPaving);
  for (const [x, kind] of [
    [4, 'window'],
    [6, 'door'],
    [8, 'window'],
    [12, 'window'],
    [14, 'door'],
    [16, 'window'],
    [20, 'window'],
    [22, 'door'],
    [24, 'window'],
  ] as const)
    b.object(x, 6, `tile.cliff_${kind}`);
  // The lower row, with a stair each side of it.
  cliff(b, 5, 10, 20, 5);
  for (const x of [2, 3, 4, 25, 26, 27]) b.rect(x, 10, 1, 5, Terrain.OldPaving);
  for (const x of [0, 1, 28, 29]) for (let y = 7; y < 15; y++) b.object(x, y, CLIFF_TOP);
  for (const x of [0, 1, 28, 29]) b.object(x, 15, CLIFF).object(x, 16, CLIFF);
  for (const [x, kind] of [
    [7, 'window'],
    [9, 'door'],
    [11, 'window'],
    [15, 'window'],
    [17, 'door'],
    [19, 'window'],
    [22, 'window'],
  ] as const)
    b.object(x, 14, `tile.cliff_${kind}`);
  b.rect(2, 15, w - 4, 8, Terrain.OldPaving);
  b.place('fixture.waystone', LANTERN_STEPS_STONE.x, LANTERN_STEPS_STONE.y);
  b.place('fixture.rest_point', 23, 19);
  each(b, 'tile.night_lamp', [
    [5, 8],
    [11, 8],
    [18, 8],
    [24, 8],
    [6, 16],
    [13, 16],
    [21, 16],
    [4, 22],
    [25, 22],
  ]);
  each(b, 'tile.lamp_row', [
    [9, 18],
    [19, 18],
  ]);
  b.place('fixture.gd_fire', 10, 20);
  b.object(10, 20, 'tile.brazier');
  b.place('prop.camp_pot', 7, 20);
  b.detail(12, 21, 'tile.rug_blue').detail(19, 21, 'tile.rug_red');
  each(b, 'tile.cushions', [
    [12, 19],
    [18, 21],
  ]);
  b.object(26, 18, 'tile.water_jars')
    .object(3, 18, 'tile.old_jars')
    .object(8, 25, 'tile.sign_post');
  return b.toStamp('lantern_steps');
}

export const SALTCAMP_SIZE = { w: 28, h: 24 } as const;
export const SALTCAMP_STONE = { x: 13, y: 12 } as const;

/** Saltcamp: huts of cut salt, stacks waiting for a camel, and the pens. */
function saltcamp(): StampV2 {
  const { w, h } = SALTCAMP_SIZE;
  const b = new StampBuilder(w, h, Terrain.SaltPan);
  const hut = (x: number, y: number, n: number, door: number, label: string): void => {
    b.claim(x, y, n, 4, label);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++)
        b.object(
          x + i,
          y + j,
          j < 2
            ? 'tile.wall_salt_top'
            : j === 3 && i === door
              ? 'tile.wall_salt_door'
              : j === 3 && i % 2 !== door % 2
                ? 'tile.wall_salt_window'
                : 'tile.wall_salt',
        );
  };
  hut(2, 2, 7, 3, 'cutters');
  hut(11, 1, 5, 2, 'weigh hut');
  hut(3, 14, 6, 2, 'breeders');
  b.place('fixture.waystone', SALTCAMP_STONE.x, SALTCAMP_STONE.y);
  b.place('fixture.rest_point', 9, 9);
  b.place('fixture.gd_sail_shade', 9, 8);
  b.object(7, 10, 'tile.sail_post').object(11, 10, 'tile.sail_post').overhead(9, 9, 'tile.sail_1');
  each(b, 'tile.salt_stack', [
    [18, 3],
    [19, 4],
    [21, 3],
    [22, 4],
    [17, 8],
    [24, 3],
  ]);
  each(b, 'tile.salt_saw', [
    [20, 7],
    [23, 7],
  ]);
  b.fence(17, 12, 26, 12);
  b.fence(17, 20, 26, 20);
  b.fence(17, 12, 17, 20, [3, 4]);
  b.fence(26, 12, 26, 20);
  each(b, 'tile.camel_saddle', [
    [19, 13],
    [22, 13],
  ]);
  each(b, 'tile.fodder', [
    [24, 18],
    [20, 18],
  ]);
  b.object(15, 18, 'tile.water_jars').object(12, 20, 'tile.sign_post');
  b.place('node.fishing_salt_hole', 11, 17);
  return b.toStamp('saltcamp');
}

export const MAP_HALL_SIZE = { w: 28, h: 24 } as const;
export const MAP_HALL_STONE = { x: 19, y: 16 } as const;

/** The Society of the Folded Map: a dome with a slit in it, on a shelf of the red canyons. */
function mapHall(): StampV2 {
  const { w, h } = MAP_HALL_SIZE;
  const b = new StampBuilder(w, h, Terrain.RedFloor);
  cliff(b, 0, 0, w, 5);
  b.rect(4, 11, 20, 8, Terrain.OldPaving);
  wide(b, 'tile.map_dome', 11, 12, 2, 4);
  b.rect(9, 13, 5, 6, Terrain.OldPaving);
  b.place('fixture.waystone', MAP_HALL_STONE.x, MAP_HALL_STONE.y);
  b.place('fixture.rest_point', 23, 18);
  each(b, 'tile.map_table', [
    [16, 13],
    [6, 14],
  ]);
  each(b, 'tile.star_board', [
    [17, 9],
    [19, 9],
  ]);
  each(b, 'tile.night_lamp', [
    [8, 14],
    [14, 14],
    [4, 18],
  ]);
  b.object(21, 13, 'tile.water_jars').object(12, 21, 'tile.sign_post');
  each(b, 'tile.red_rock_0', [
    [2, 8],
    [25, 9],
    [1, 20],
  ]);
  return b.toStamp('map_hall');
}

// ---- The buried city

export const TOWER_SIZE = { w: 21, h: 26 } as const;
/** The Waystone on the tower's roof, and the foot of the picture it is known by from afar. */
export const TOWER_STONE = { x: 13, y: 8 } as const;
export const TOWER_AT = { x: 9, y: 7 } as const;
export const TOWER_HEIGHT = 8;

/**
 * The buried tower: its roof stands clear of the sand, and the way up is a climb up its broken south
 * side, with one ledge to stop on (section "Settlements": hard to reach).
 */
function buriedTower(): StampV2 {
  const { w, h } = TOWER_SIZE;
  const b = new StampBuilder(w, h);
  for (let y = 4; y < 22; y++)
    for (let x = 3; x < 18; x++) {
      const roof = y < 12;
      b.ground(x, y, Terrain.OldPaving);
      const rim = x === 3 || x === 17 || y === 4;
      if (roof && !rim) continue;
      b.object(
        x,
        y,
        roof
          ? 'tile.old_wall_top'
          : y % 5 === 3 && x % 4 === 1
            ? 'tile.old_wall_carved'
            : 'tile.old_wall',
      );
    }
  // The climb: six rows, a ledge, and four more, three holds wide.
  for (let x = 9; x <= 11; x++)
    for (let y = 12; y < 22; y++) if (y !== 16) b.ground(x, y, Terrain.Holds).clear(x, y);
  for (let x = 8; x <= 12; x++) b.ground(x, 16, Terrain.OldPaving).clear(x, 16);
  wide(b, 'tile.buried_tower', TOWER_AT.x, TOWER_AT.y, 1, 2);
  b.place('fixture.waystone', TOWER_STONE.x, TOWER_STONE.y);
  b.place('fixture.rest_point', 6, 10);
  b.object(15, 10, 'tile.old_jars').object(5, 6, 'tile.old_column_broken');
  // Sand, banked against its feet.
  for (const x of [2, 3, 4, 6, 14, 16, 17, 18]) b.object(x, 22, 'tile.sand_bank');
  b.object(7, 23, 'tile.old_column').object(13, 23, 'tile.old_column');
  return b.toStamp('buried_tower');
}

/** A block of the old city: walls with doors in them, a court, and pots nobody came back for. */
function ruin(id: string, w: number, h: number, seed: number): StampV2 {
  const b = new StampBuilder(w, h, Terrain.OldPaving);
  const k = (x: number, y: number): number =>
    (Math.imul(x + 3, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(seed, 83492791)) >>> 6;
  for (let x = 1; x < w - 1; x++)
    for (const y of [2, h - 3]) {
      if (k(x, y) % 5 === 0 || (x > w / 2 - 2 && x < w / 2 + 2)) continue;
      b.object(x, y - 1, 'tile.old_wall_top');
      b.object(x, y, k(x, y) % 4 === 1 ? 'tile.old_wall_carved' : 'tile.old_wall');
    }
  for (let y = 3; y < h - 4; y++)
    for (const x of [1, w - 2])
      if (k(x, y) % 4 !== 0 && Math.abs(y - h / 2) > 1.2) b.object(x, y, 'tile.old_wall_top');
  for (const [x, y] of [
    [4, 5],
    [w - 5, 5],
    [4, h - 6],
    [w - 5, h - 6],
  ] as const)
    b.object(x, y, k(x, y) & 1 ? 'tile.old_column' : 'tile.old_column_broken');
  for (let i = 0; i < 4; i++) {
    const x = 3 + (k(i, 40) % (w - 6));
    const y = 4 + (k(i, 41) % (h - 9));
    if (!b.get(x, y).object) b.object(x, y, i & 1 ? 'tile.jar_fallen' : 'tile.old_jars');
  }
  // The city is all walls and paving, where no zone spawner finds room: a clerk by day, and what is in
  // the jars by night (POW-M9-07 part B).
  const [mx, my] = [w >> 1, h >> 1];
  b.place('spawner.zc_d_dust_clerk', mx, my).place('spawner.zc_n_jar_lurker', mx + 1, my);
  return b.toStamp(id);
}

// ---- The dungeons' fronts

/** The House of Rules: a hall with a notice over its door. */
function rulesFront(): StampV2 {
  const b = new StampBuilder(26, 18, Terrain.OldPaving);
  for (let x = 0; x < 26; x++) for (let y = 0; y < 3; y++) b.object(x, y, 'tile.old_wall_top');
  wide(b, 'tile.rules_hall', 12, 7, 2, 4);
  for (const x of [9, 15]) for (let y = 4; y <= 7; y++) b.object(x, y, 'tile.gd_solid');
  each(b, 'tile.old_column', [
    [5, 10],
    [19, 10],
    [5, 15],
    [19, 15],
  ]);
  each(b, 'tile.old_jars', [
    [3, 6],
    [22, 7],
  ]);
  b.object(16, 10, 'tile.sign_post');
  b.place('fixture.rest_point', 21, 12);
  return b.toStamp('rules_front');
}

export const BURNING_GLASS_SIZE = { w: 24, h: 24 } as const;
export const BURNING_GLASS_AT = { x: 11, y: 15 } as const;
export const BURNING_GLASS_HEIGHT = 10;

/** The Burning Glass: the tower of lenses, on ground it has melted smooth. */
function burningGlass(): StampV2 {
  const { w, h } = BURNING_GLASS_SIZE;
  const b = new StampBuilder(w, h);
  patch(b, 11.5, 14, 11.5, 9.5, Terrain.Glass);
  wide(b, 'tile.burning_glass', BURNING_GLASS_AT.x, BURNING_GLASS_AT.y, 1, 3);
  each(b, 'tile.glass_spire_0', [
    [3, 12],
    [19, 11],
    [17, 20],
  ]);
  each(b, 'tile.glass_spire_1', [
    [5, 18],
    [21, 16],
  ]);
  b.object(15, 18, 'tile.sign_post');
  b.place('fixture.rest_point', 7, 20);
  b.place('fixture.gd_sail_shade', 7, 19);
  b.object(4, 21, 'tile.sail_post').object(10, 21, 'tile.sail_post').overhead(7, 20, 'tile.sail_1');
  return b.toStamp('burning_glass_front');
}

/** The Hourglass, standing on the salt as if somebody had put it down to go and look for something. */
function hourglass(): StampV2 {
  const b = new StampBuilder(22, 18, Terrain.SaltPan);
  wide(b, 'tile.hourglass_front', 10, 9, 1, 3);
  each(b, 'tile.salt_stack', [
    [4, 6],
    [5, 12],
    [17, 7],
  ]);
  each(b, 'tile.sand_bank', [
    [8, 11],
    [13, 12],
    [15, 10],
  ]);
  b.object(14, 14, 'tile.sign_post');
  b.place('fixture.rest_point', 18, 13);
  return b.toStamp('hourglass_front');
}

export const MIRROR_STAIR_SIZE = { w: 30, h: 26 } as const;
export const MIRROR_STAIR_STONE = { x: 12, y: 17 } as const;

/**
 * The Mirror Stair: the pass gate in the east cliff, a Waystone before it, and beside it the two harder
 * ways east, the gate that opens to whoever can read it and the foot of the long climb.
 */
function mirrorStair(): StampV2 {
  const { w, h } = MIRROR_STAIR_SIZE;
  const b = new StampBuilder(w, h, Terrain.OldPaving);
  cliff(b, 0, 0, w, 8);
  wide(b, 'tile.mirror_gate', 15, 8, 1, 1);
  b.object(24, 8, 'tile.read_gate').object(25, 8, 'tile.gd_solid').object(23, 8, 'tile.gd_solid');
  for (let x = 0; x < w; x++) if (!b.get(x, 8).object) b.object(x, 8, CLIFF);
  // The foot of the long climb: four rows of holds, and a ledge out of sight above them.
  for (let y = 4; y < 9; y++) b.ground(3, y, Terrain.Holds).clear(3, y);
  for (let y = 9; y < h; y++) b.object(w - 1, y, CLIFF_TOP).object(w - 2, y, CLIFF_TOP);
  b.place('fixture.waystone', MIRROR_STAIR_STONE.x, MIRROR_STAIR_STONE.y);
  b.place('fixture.rest_point', 6, 14);
  each(b, 'tile.night_lamp', [
    [12, 10],
    [18, 10],
  ]);
  each(b, 'tile.old_column', [
    [9, 13],
    [21, 13],
  ]);
  b.object(20, 17, 'tile.sign_post')
    .object(3, 12, 'tile.old_jars')
    .object(25, 18, 'tile.map_table');
  return b.toStamp('mirror_stair');
}

// ---- The Drover's Line

/** One pole of the Drover's Line, with a flag on it. */
function pole(): StampV2 {
  const b = new StampBuilder(1, 1, Terrain.Dune);
  b.object(0, 0, 'tile.drover_pole');
  return b.toStamp('gd_pole');
}

/** A rest on the Drover's Line: a sail on two posts, a bedroll and jars. */
function sailRest(id: string, v: 0 | 1): StampV2 {
  const b = new StampBuilder(9, 6, Terrain.Drove);
  b.object(1, 3, 'tile.sail_post').object(7, 3, 'tile.sail_post');
  b.overhead(4, 2, `tile.sail_${v}`);
  b.place('fixture.rest_point', 4, 3);
  b.place('fixture.gd_sail_shade', 4, 2);
  b.object(6, 1, 'tile.water_jars').object(2, 1, v ? 'tile.camel_saddle' : 'tile.half_wheel');
  return b.toStamp(id);
}

// ---- Arrivals

/** The Weir's yard on the desert's side: dressed stone behind, the first pole ahead. */
function weirYard(): StampV2 {
  const w = 16;
  const h = 13;
  const b = new StampBuilder(w, h, Terrain.Drove);
  for (let x = 0; x < w; x++) {
    if (x === 7) continue;
    b.object(x, h - 2, 'tile.wall_dressed_rampart').object(x, h - 1, 'tile.wall_dressed');
  }
  for (const y of [h - 2, h - 1]) b.object(6, y, 'tile.gate_pier').object(8, y, 'tile.gate_pier');
  b.place('fixture.rest_point', 12, 6);
  b.object(3, 7, 'tile.sign_post').object(13, 3, 'tile.water_jars').object(2, 3, 'tile.crate');
  b.object(4, 1, 'tile.drover_pole').object(11, 1, 'tile.drover_pole');
  return b.toStamp('gd_weir_yard');
}

/** Where the old culvert comes up: a round mouth in the rock, dry these hundred years. */
function culvertMouth(): StampV2 {
  const b = new StampBuilder(14, 11, Terrain.Dune);
  cliff(b, 0, 0, 14, 4);
  b.object(6, 3, 'tile.pan_edge')
    .object(8, 3, 'tile.pan_edge')
    .ground(7, 3, Terrain.Slate)
    .clear(7, 3);
  b.object(4, 5, 'tile.old_jars').object(10, 5, 'tile.sand_bank').object(11, 6, 'tile.sand_bank');
  b.place('fixture.rest_point', 3, 8);
  palm(b, 11, 9);
  return b.toStamp('gd_culvert_mouth');
}

/** The drover's ford: the last of the Mire's water, running out into the sand. */
function fordEnd(): StampV2 {
  const b = new StampBuilder(14, 12, Terrain.Dune);
  for (let x = 0; x < 14; x++)
    if (x < 6 || x > 8) b.object(x, 11, CLIFF_TOP).object(x, 10, CLIFF_TOP);
  patch(b, 7, 9, 5, 5, Terrain.Grass);
  b.rect(6, 7, 3, 5, Terrain.Wade);
  b.object(4, 6, 'tile.drover_pole').object(10, 6, 'tile.drover_pole');
  b.place('fixture.rest_point', 2, 3);
  b.object(11, 4, 'tile.camel_saddle');
  return b.toStamp('gd_ford_end');
}

/** Where a glider comes down off Frostspine: a long furrow in a dune, and somebody else's kite. */
function glideLanding(): StampV2 {
  const b = new StampBuilder(12, 10, Terrain.Dune);
  for (let x = 2; x < 9; x++) b.detail(x, 5, 'tile.sand_tracks');
  b.object(10, 4, 'tile.sail_post').object(1, 7, 'tile.drover_pole');
  b.place('fixture.rest_point', 9, 7);
  return b.toStamp('gd_glide_landing');
}

export const GLASS_DESERT_STAMPS: readonly StampV2[] = [
  ...MIRAGE_STAMPS,
  well('gd_south_well', (b) => {
    // Reeds from the Mire, and a cook's fire that is never quite out.
    b.object(33, 14, 'tile.crate').object(34, 15, 'tile.barrel').object(8, 22, 'tile.brazier');
    b.place('fixture.gd_fire', 8, 22);
  }),
  well('gd_west_well', (b) => {
    // Market days: a stall left standing, salt, and a saddle waiting for its camel.
    b.object(33, 14, 'tile.spice_stall').object(6, 20, 'tile.salt_stack');
    b.object(7, 21, 'tile.salt_stack').object(35, 17, 'tile.camel_saddle');
  }),
  well('gd_old_gate_well', (b) => {
    // The old gate it is named for: two columns and half of a wall with writing on it.
    b.object(5, 18, 'tile.old_column').object(9, 18, 'tile.old_column_broken');
    b.object(34, 15, 'tile.old_wall_carved').object(35, 15, 'tile.old_wall_carved');
    b.object(36, 15, 'tile.old_wall').object(8, 22, 'tile.night_lamp');
  }),
  oasis('gd_oasis_a', false),
  oasis('gd_oasis_b', true),
  lanternSteps(),
  saltcamp(),
  mapHall(),
  buriedTower(),
  ruin('gd_ruin_a', 18, 15, 1),
  ruin('gd_ruin_b', 15, 17, 2),
  ruin('gd_ruin_c', 21, 13, 3),
  rulesFront(),
  burningGlass(),
  hourglass(),
  mirrorStair(),
  pole(),
  sailRest('gd_sail_rest_0', 0),
  sailRest('gd_sail_rest_1', 1),
  weirYard(),
  culvertMouth(),
  fordEnd(),
  glideLanding(),
];
