import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';

/*
 * Ironvale's stamps (POW-M8-07 part A, regions/04-ironvale sections 2, 4, 6 and 7): Copperbottom,
 * Cinderwell, Oathhold, the Quarry Cut, the mine heads, the old works, the closed route ends and
 * the far sights. Anvil Rest and the rail yards are in `anvilRest.ts`. The
 * shafts' ladders are placed by the region spec at the feet of the headframes here. The dungeons are
 * later work, so their ways down are shut. Rails are part D: the gaps left
 * for them are the ones `railCorridors` in the region spec runs through.
 */

type Xy = readonly [number, number];

/** Puts one tile on each of a list of spots. */
export function each(b: StampBuilder, tile: string, at: readonly Xy[]): void {
  for (const [x, y] of at) b.object(x, y, tile);
}

/** Quarry rock along a run, in its two faces by turns. */
function rockRow(b: StampBuilder, x: number, y: number, w: number, h = 1): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) b.object(x + i, y + j, `tile.quarry_face_${(i + j) % 2}`);
}

/** A facade of dressed stone or smelter brick, slate over its top two rows, a door in the front. */
export function house(
  b: StampBuilder,
  x: number,
  y: number,
  w: number,
  h: number,
  door: number,
  kind: 'dressed' | 'brick',
  label: string,
): void {
  b.claim(x, y, w, h, label);
  const lit = kind === 'dressed' ? 'window' : 'mouth';
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const front = j === h - 1;
      // A smelter shows two fire mouths; a stone house a window every second tile.
      const opening = kind === 'dressed' ? i % 2 === 1 : i === 1 || i === w - 2;
      const part = !front ? '' : i === door ? '_door' : opening ? `_${lit}` : '';
      b.ground(x + i, y + j, Terrain.Slate);
      b.object(x + i, y + j, `tile.wall_${kind}${part}`);
      if (j < 2) {
        const col = i === 0 ? 'l' : i === w - 1 ? 'r' : 'm';
        b.overhead(x + i, y + j, `tile.roof_slate_${j}${col}`);
      }
    }
}

/** A gap in a rampart, as the first and last open tile along its side. */
export interface Gap {
  lo: number;
  hi: number;
}

/**
 * A dressed stone rampart round a whole stamp, open at the gaps, with a pier on each side of one.
 * The walls that face south stand two tiles tall so they read as walls. With `walk`, the north
 * wall is a walk two tiles deep behind its battlement, with steps up at those tiles.
 */
export function rampart(
  b: StampBuilder,
  gaps: { n?: readonly Gap[]; s?: readonly Gap[]; w?: readonly Gap[]; e?: readonly Gap[] },
  walk?: Gap,
): void {
  const inGap = (list: readonly Gap[] | undefined, k: number): boolean =>
    (list ?? []).some((g) => k >= g.lo && k <= g.hi);
  const byGap = (list: readonly Gap[] | undefined, k: number): boolean =>
    (list ?? []).some((g) => k === g.lo - 1 || k === g.hi + 1);
  for (let x = 0; x < b.w; x++) {
    for (const [side, top, foot] of [
      [gaps.n, 0, 1],
      [gaps.s, b.h - 2, b.h - 1],
    ] as const) {
      if (inGap(side, x)) continue;
      if (walk && top === 0) {
        b.object(x, 0, 'tile.wall_dressed_rampart');
        if (x === 0 || x === b.w - 1) b.object(x, 1, 'tile.wall_dressed_rampart');
        else {
          b.ground(x, 1, Terrain.Slate).ground(x, 2, Terrain.Slate);
          if (x >= walk.lo && x <= walk.hi) b.ground(x, 3, Terrain.Planks);
          else b.object(x, 3, byGap([walk], x) ? 'tile.gate_pier' : 'tile.wall_dressed');
        }
        continue;
      }
      b.object(x, top, 'tile.wall_dressed_rampart');
      b.object(x, foot, byGap(side, x) ? 'tile.gate_pier' : 'tile.wall_dressed');
    }
  }
  for (let y = 2; y < b.h - 2; y++)
    for (const [side, x] of [
      [gaps.w, 0],
      [gaps.e, b.w - 1],
    ] as const)
      if (!inGap(side, y))
        b.object(x, y, byGap(side, y) ? 'tile.gate_pier' : 'tile.wall_dressed_rampart');
}

/** A pool of spring water, a pale rim of gravel round it, crust and vents at its edge. */
function pool(b: StampBuilder, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = 0; y < b.h; y++)
    for (let x = 0; x < b.w; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      const rim = ((x - cx) / (rx + 1.6)) ** 2 + ((y - cy) / (ry + 1.6)) ** 2;
      if (d <= 1) b.ground(x, y, Terrain.Spring);
      else if (rim <= 1) {
        b.ground(x, y, Terrain.Scree);
        if ((x * 5 + y * 3) % 4 === 0) b.detail(x, y, 'tile.sulfur_crust');
      }
    }
}

/** Copperbottom is 30 x 24 tiles. */
export const COPPERBOTTOM_SIZE = { w: 30, h: 24 } as const;
/** Its Waystone, before the canteen, in stamp tiles. */
export const COPPERBOTTOM_STONE = { x: 15, y: 11 } as const;

/**
 * Copperbottom (regions/04 section 4): a mine camp of huts round the canteen and its Waystone, the
 * shift bell, spoil and pit props. The lines come up its east side.
 */
function copperbottom(): StampV2 {
  const { w, h } = COPPERBOTTOM_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(1, 6, w - 2, 12, Terrain.Slate).rect(12, 0, 5, 8, Terrain.Slate);
  // The canteen, the only stone building in the camp.
  house(b, 18, 3, 9, 5, 3, 'dressed', 'canteen');
  b.object(26, 8, 'tile.barrel').object(27, 8, 'tile.crate');
  // The miners' huts, thatch over timber.
  b.building(2, 2, 5, 4, { roof: 'thatch', door: 2, label: 'hut one' });
  b.building(2, 9, 5, 4, { roof: 'thatch', door: 3, label: 'hut two' });
  b.building(2, 16, 5, 4, { roof: 'thatch', door: 1, label: 'hut three' });
  b.building(9, 17, 5, 4, { roof: 'thatch', door: 2, label: 'hut four' });
  b.building(17, 17, 5, 4, { roof: 'thatch', door: 2, label: 'hut five' });
  const st = COPPERBOTTOM_STONE;
  b.place('fixture.waystone', st.x, st.y);
  b.object(11, 10, 'tile.shift_bell');
  b.place('fixture.rest_point', 19, 13);
  // Two claimable shafts: each ladder goes at its headframe's foot (part C).
  b.object(8, 13, 'tile.headframe').object(23, 12, 'tile.headframe');
  each(b, 'tile.log_pile', [
    [27, 13],
    [28, 13],
    [28, 14],
  ]);
  each(b, 'tile.spoil_heap', [
    [26, 17],
    [27, 18],
    [25, 19],
    [27, 20],
  ]);
  each(b, 'tile.lantern_post', [
    [10, 6],
    [21, 11],
    [12, 14],
  ]);
  b.object(11, 1, 'tile.sign_post');
  return b.toStamp('copperbottom');
}

/** Number Nine's entrance, in stamp tiles: the adit, open since POW-M8-08 part B1. */
export const NUMBER_NINE_DOOR = { x: 7, y: 3 } as const;

/** Number Nine (regions/04 section 8): the old mine above the camp. A timbered mouth in rock. */
function numberNine(): StampV2 {
  const b = new StampBuilder(16, 11);
  b.rect(0, 4, 16, 7, Terrain.Slate);
  rockRow(b, 0, 0, 16, 4);
  b.object(6, 3, 'tile.pan_edge').object(8, 3, 'tile.pan_edge');
  // The adit: slate underfoot, the rock cut away. The way in is Number Nine's mouth portal.
  b.ground(NUMBER_NINE_DOOR.x, NUMBER_NINE_DOOR.y, Terrain.Slate).clear(
    NUMBER_NINE_DOOR.x,
    NUMBER_NINE_DOOR.y,
  );
  b.object(12, 8, 'tile.headframe');
  each(b, 'tile.spoil_heap', [
    [1, 5],
    [2, 7],
    [1, 9],
  ]);
  b.object(4, 6, 'tile.sign_post').object(14, 5, 'tile.crate').object(9, 5, 'tile.torch');
  return b.toStamp('number_nine');
}

/** A working mine head: a headframe over its shaft, spoil, props. Claims are POW-M8-08. */
function mineHead(): StampV2 {
  const b = new StampBuilder(13, 10);
  b.rect(1, 1, 11, 8, Terrain.Slate);
  b.object(6, 5, 'tile.headframe');
  each(b, 'tile.spoil_heap', [
    [2, 2],
    [3, 1],
    [1, 4],
  ]);
  each(b, 'tile.log_pile', [
    [9, 2],
    [10, 2],
  ]);
  b.object(9, 7, 'tile.crate').object(10, 7, 'tile.barrel').object(3, 8, 'tile.lantern_post');
  return b.toStamp('mine_head');
}

/** The Quarry Cut is 28 x 22 tiles. */
export const QUARRY_CUT_SIZE = { w: 28, h: 22 } as const;
/** Its Waystone, at the crane's foot, in stamp tiles. */
export const QUARRY_CUT_STONE = { x: 15, y: 13 } as const;

/**
 * The Quarry Cut (regions/04 sections 2 and 6): two benches cut into the rock, open to the south
 * for the road and the line, and to the west for the way to the old works. The crane stands over
 * squared blocks with the Waystone at its foot.
 */
function quarryCut(): StampV2 {
  const { w, h } = QUARRY_CUT_SIZE;
  const b = new StampBuilder(w, h, Terrain.Slate);
  rockRow(b, 0, 0, w, 3);
  rockRow(b, 0, 3, 7, 4);
  rockRow(b, 21, 3, 7, 5);
  rockRow(b, 0, 7, 2, 3);
  rockRow(b, 26, 8, 2, 14);
  rockRow(b, 0, 14, 2, 8);
  rockRow(b, 2, 19, 7, 3);
  rockRow(b, 21, 20, 5, 2);
  b.object(12, 12, 'tile.quarry_crane');
  b.place('fixture.waystone', QUARRY_CUT_STONE.x, QUARRY_CUT_STONE.y);
  each(b, 'tile.quarry_block', [
    [9, 5],
    [10, 5],
    [12, 5],
    [18, 6],
    [23, 11],
    [24, 11],
    [24, 13],
    [3, 17],
  ]);
  // The cut's claimable shaft, off the way through (part C).
  b.object(5, 14, 'tile.headframe');
  for (const [x, y] of [
    [8, 9],
    [14, 6],
    [20, 10],
    [6, 12],
    [22, 16],
    [10, 17],
  ] as const)
    b.detail(x, y, `tile.rubble_${(x + y) % 2}`);
  b.object(22, 18, 'tile.lantern_post').object(9, 18, 'tile.sign_post');
  return b.toStamp('quarry_cut');
}

/** The old works (regions/04 section 2): the shells of three halls and a headframe with no wheel. */
function oldWorks(): StampV2 {
  const b = new StampBuilder(28, 22);
  b.rect(1, 1, 26, 20, Terrain.Slate);
  // Each shell is a broken outline: the tiles missing from it are the ways in.
  const shell = (x: number, y: number, w: number, h: number, seed: number): void => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (i !== 0 && j !== 0 && i !== w - 1 && j !== h - 1) continue;
        const k = (i * 7 + j * 5 + seed) % 6;
        if (k === 0) b.detail(x + i, y + j, 'tile.rubble_0');
        else if (k === 1) b.detail(x + i, y + j, 'tile.rubble_1');
        else b.object(x + i, y + j, 'tile.wall_dressed');
      }
  };
  shell(3, 3, 9, 6, 0);
  shell(16, 2, 8, 7, 3);
  shell(5, 13, 8, 6, 5);
  b.object(20, 16, 'tile.headframe_ruin');
  each(b, 'tile.spoil_heap', [
    [24, 12],
    [25, 13],
    [15, 18],
  ]);
  each(b, 'tile.quarry_block', [
    [14, 11],
    [2, 11],
  ]);
  return b.toStamp('old_works');
}

/** Cinderwell is 36 x 32 tiles. */
export const CINDERWELL_SIZE = { w: 36, h: 32 } as const;
/** Its Waystone, at the main pool, in stamp tiles. */
export const CINDERWELL_STONE = { x: 15, y: 19 } as const;
/**
 * The hot spring fishing spots (regions/04 section 4), in stamp tiles: open ground at the water's
 * edge. The fish and their nodes come with POW-M8-08.
 */
export const CINDERWELL_FISHING: readonly Xy[] = [
  [20, 14],
  [9, 15],
  [31, 21],
];

/**
 * Cinderwell (regions/04 section 4): bathhouses of dressed stone on the north side, brick smelters
 * on the south, steaming pools between them and the Waystone at the main pool. The Emberrun rises
 * in the west pool and runs out of the stamp's west edge.
 */
function cinderwell(): StampV2 {
  const { w, h } = CINDERWELL_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(2, 7, 32, 23, Terrain.Scree);
  pool(b, 14.5, 13.5, 4.6, 3.2);
  pool(b, 29.5, 17.5, 3.4, 2.6);
  // The Emberrun's rise, on the west edge.
  pool(b, 3, 18.5, 3.6, 2.4);
  b.rect(0, 17, 2, 3, Terrain.Spring);
  // The street between the pools and the smelters, out to the road and the great spring.
  b.rect(12, 20, 5, h - 20, Terrain.Cobble);
  b.rect(12, 20, 24, 3, Terrain.Cobble);
  b.rect(33, 13, 3, 8, Terrain.Cobble);
  house(b, 3, 2, 9, 6, 4, 'dressed', 'bathhouse one');
  house(b, 15, 2, 9, 6, 4, 'dressed', 'bathhouse two');
  house(b, 2, 24, 8, 5, 3, 'brick', 'smelter one');
  house(b, 24, 24, 9, 5, 4, 'brick', 'smelter two');
  each(b, 'tile.brick_chimney', [
    [1, 28],
    [10, 28],
    [23, 28],
    [33, 28],
  ]);
  b.place('fixture.waystone', CINDERWELL_STONE.x, CINDERWELL_STONE.y);
  each(b, 'tile.bath_rack', [
    [12, 8],
    [14, 8],
    [25, 7],
  ]);
  each(b, 'tile.steam_vent', [
    [22, 11],
    [27, 13],
    [7, 14],
    [25, 18],
  ]);
  each(b, 'tile.lantern_post', [
    [11, 20],
    [18, 23],
    [32, 23],
  ]);
  each(b, 'tile.spoil_heap', [
    [11, 26],
    [22, 26],
  ]);
  b.place('fixture.rest_point', 10, 10);
  return b.toStamp('cinderwell');
}

/** The Forge of Ash's entrance under the largest spring, in stamp tiles: open since POW-M8-08 B2a. */
export const FORGE_OF_ASH_DOOR = { x: 12, y: 3 } as const;

/** The great spring (regions/04 section 4): the largest pool, with the Forge's stone door behind it. */
function greatSpring(): StampV2 {
  const b = new StampBuilder(24, 22);
  b.rect(3, 4, 18, 4, Terrain.Slate);
  rockRow(b, 4, 0, 16, 4);
  // The stone door, open: slate underfoot, the rock cut away. The way in is the Forge's mouth portal.
  b.ground(FORGE_OF_ASH_DOOR.x, FORGE_OF_ASH_DOOR.y, Terrain.Slate).clear(
    FORGE_OF_ASH_DOOR.x,
    FORGE_OF_ASH_DOOR.y,
  );
  b.object(FORGE_OF_ASH_DOOR.x - 1, 3, 'tile.wall_brick_mouth');
  b.object(FORGE_OF_ASH_DOOR.x + 1, 3, 'tile.wall_brick_mouth');
  pool(b, 12, 14, 8.6, 5.4);
  // Stepping ground to the door runs round both sides of the water.
  b.rect(0, 11, 3, 3, Terrain.Cobble);
  each(b, 'tile.steam_vent', [
    [3, 7],
    [20, 7],
    [21, 19],
    [2, 19],
  ]);
  return b.toStamp('great_spring');
}

/** A small steaming pool, for the springs' open ground. */
function warmPool(): StampV2 {
  const b = new StampBuilder(11, 9);
  pool(b, 5, 4, 3.4, 2.3);
  b.object(9, 1, 'tile.steam_vent').object(1, 7, 'tile.steam_vent');
  return b.toStamp('warm_pool');
}

/** Oathhold is 40 x 34 tiles. */
export const OATHHOLD_SIZE = { w: 40, h: 34 } as const;
/** Its Waystone, in the training yard, in stamp tiles. */
export const OATHHOLD_STONE = { x: 14, y: 21 } as const;
/** A spot on its north wall's walk, under Frostspine's peaks, in stamp tiles. */
export const OATHHOLD_WALL = { x: 19, y: 1 } as const;
/** Its gate, on the west side, where the north road passes. */
export const OATHHOLD_GATE = { lo: 16, hi: 19 } as const;
/** The Iron Oath's hall post, in stamp tiles, west of the hall door. */
export const OATH_POST = { x: 14, y: 13 } as const;

/**
 * Oathhold (regions/04 section 4): the Iron Oath's walled fort. Their hall on the north side, shut
 * until the guild comes, the training yard with the Waystone, and the raid muster ground.
 */
function oathhold(): StampV2 {
  const { w, h } = OATHHOLD_SIZE;
  const b = new StampBuilder(w, h, Terrain.Scree);
  b.rect(0, OATHHOLD_GATE.lo, 24, 4, Terrain.Cobble);
  // The north wall is walked: Frostspine's peaks are seen from it (section 7).
  rampart(b, { w: [OATHHOLD_GATE] }, { lo: 27, hi: 28 });
  house(b, 12, 4, 14, 8, 7, 'dressed', 'Iron Oath hall');
  // The Iron Oath's hall post, beside the hall door (POW-M8-08 part C1).
  b.place('fixture.guild_hall_iron_oath', OATH_POST.x, OATH_POST.y);
  each(b, 'tile.oath_banner', [
    [11, 12],
    [16, 12],
    [22, 12],
    [27, 12],
  ]);
  // The training yard: packed earth inside a low wall, open on the gate's side.
  b.rect(4, 21, 14, 10, Terrain.Dirt);
  each(b, 'tile.target_straw', [
    [5, 23],
    [5, 25],
    [5, 27],
    [9, 29],
    [12, 29],
  ]);
  b.place('fixture.waystone', OATHHOLD_STONE.x, OATHHOLD_STONE.y);
  // The muster ground, east of the yard.
  b.rect(23, 15, 14, 15, Terrain.Slate);
  each(b, 'tile.oath_banner', [
    [22, 15],
    [22, 29],
    [37, 15],
    [37, 29],
  ]);
  house(b, 30, 4, 7, 5, 3, 'dressed', 'barracks');
  house(b, 3, 4, 6, 5, 2, 'dressed', 'armory');
  each(b, 'tile.crate', [
    [28, 10],
    [29, 10],
    [10, 8],
  ]);
  b.object(3, 15, 'tile.lantern_post').object(3, 20, 'tile.lantern_post');
  b.place('fixture.rest_point', 20, 14);
  return b.toStamp('oathhold');
}

/** The Highgate's door, in stamp tiles: open since POW-M8-08 B2b, its mouth portal on it. */
export const HIGHGATE_DOOR = { x: 7, y: 3 } as const;

/** The Highgate (regions/04 section 7): a great gate across the pass, as wide as the pass. */
function highgateFront(): StampV2 {
  const b = new StampBuilder(16, 12);
  b.rect(0, 4, 16, 8, Terrain.Cobble);
  rockRow(b, 0, 0, 16, 1);
  for (let x = 0; x < 16; x++) {
    b.object(x, 1, 'tile.wall_dressed_rampart').object(x, 2, 'tile.wall_dressed');
    // The great gate: shut but for its wicket, the door the Highgate's mouth stands in.
    if (x === HIGHGATE_DOOR.x) b.ground(x, 3, Terrain.Cobble).clear(x, 3);
    else b.object(x, 3, x < 5 || x > 10 ? 'tile.wall_dressed' : 'tile.sealed_gate');
  }
  b.object(4, 3, 'tile.gate_pier').object(11, 3, 'tile.gate_pier');
  b.object(3, 6, 'tile.oath_banner').object(12, 6, 'tile.oath_banner');
  for (const [x, y] of [
    [1, 8],
    [14, 9],
    [6, 10],
    [10, 5],
  ] as const)
    b.detail(x, y, `tile.snow_patch_${(x + y) % 2}`);
  b.place('fixture.rest_point', 13, 10);
  return b.toStamp('highgate_front');
}

/** The landing yard past the Highgate (regions/04 section 7): walled, with the road to Frostspine out of its north side. */
function frostspineYard(): StampV2 {
  const b = new StampBuilder(16, 9);
  b.rect(0, 0, 16, 9, Terrain.Cobble);
  // The way on north: one gap between two piers, with its crossing in it, so nobody walks past it.
  b.wall(0, 0, 15, 0, [7, 7]);
  b.object(6, 0, 'tile.gate_pier').object(8, 0, 'tile.gate_pier');
  b.wall(0, 0, 0, 8);
  b.wall(15, 0, 15, 8);
  b.wall(0, 8, 15, 8, [7, 8]);
  b.object(7, 8, 'tile.sealed_gate').object(8, 8, 'tile.sealed_gate');
  b.object(3, 4, 'tile.crate').object(12, 4, 'tile.barrel');
  b.detail(5, 5, 'tile.snow_patch_0').detail(10, 2, 'tile.snow_patch_1');
  return b.toStamp('frostspine_yard');
}

/** The ice chimney is 8 x 26 tiles. */
export const ICE_CHIMNEY_SIZE = { w: 8, h: 26 } as const;
/** Its two rest points, in stamp tiles. */
export const ICE_CHIMNEY_REST: readonly Xy[] = [
  [3, 19],
  [4, 9],
];

/**
 * The ice chimney beside the pass (regions/04 section 7): a crack climbing through the ice with two
 * rest points. It ends at the hatch into the Highgate engineers' room (POW-M8-08 part B2b).
 */
function iceChimney(): StampV2 {
  const { w, h } = ICE_CHIMNEY_SIZE;
  const b = new StampBuilder(w, h, Terrain.Slate);
  const left = (y: number): number => 2 + Math.round(Math.sin(y / 3.1));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (y < 3 || x < left(y) || x > left(y) + 2) b.object(x, y, 'tile.ice_wall');
      else if ((x + y) % 5 === 0) b.detail(x, y, 'tile.snow_patch_0');
  // The hatch at the top: the engineers' room's way in (the Highgate's `hg_hatch`), open since B2b.
  b.ground(left(3) + 1, 2, Terrain.Slate).clear(left(3) + 1, 2);
  // West of it the chimney goes on up: a last pitch only a good climber takes, which comes out on
  // Frostspine's pasture (POW-M9-04, `crossings`).
  for (const x of [left(3) - 2, left(3) - 1]) b.ground(x, 3, Terrain.Slate).clear(x, 3);
  b.place('fixture.ice_pitch', left(3) - 1, 3);
  // The last rest point, higher up, keeps its gear locked until the storm hut's key is found.
  ICE_CHIMNEY_REST.forEach(([x, y], i) =>
    b.place(
      i === ICE_CHIMNEY_REST.length - 1 ? 'fixture.ice_rest_locked' : 'fixture.rest_point',
      x,
      y,
    ),
  );
  return b.toStamp('ice_chimney');
}

/** The shelter hut below the pass and its Waystone, in stamp tiles. */
export const PASS_SHELTER_STONE = { x: 8, y: 7 } as const;

/** The Highgate approach's shelter hut (regions/04 section 6): off the road, among rocks. */
function passShelter(): StampV2 {
  const b = new StampBuilder(12, 10);
  b.rect(1, 1, 10, 8, Terrain.Scree);
  b.building(2, 1, 5, 4, { roof: 'slate', door: 2, label: 'shelter hut' });
  b.place('fixture.waystone', PASS_SHELTER_STONE.x, PASS_SHELTER_STONE.y);
  b.place('fixture.rest_point', 4, 7);
  b.object(8, 2, 'tile.log_pile').object(9, 4, 'tile.cairn');
  // Rocks close all but the south side: the way in has to be found.
  each(b, 'tile.rock', [
    [0, 0],
    [0, 2],
    [0, 4],
    [0, 6],
    [0, 7],
    [11, 1],
    [11, 3],
    [11, 5],
    [11, 6],
    [11, 8],
  ]);
  b.detail(6, 8, 'tile.snow_patch_0').detail(9, 6, 'tile.snow_patch_1');
  return b.toStamp('pass_shelter');
}

/** The Wyrmstair's door at its top, in stamp tiles: a shut leaf of it. */
export const WYRMSTAIR_TOP_DOOR = { x: 7, y: 8 } as const;

/** The top of the Wyrmstair (regions/04 section 5, A1): a landing at the head of the stair. */
function wyrmstairTop(): StampV2 {
  const b = new StampBuilder(16, 12);
  b.rect(0, 0, 16, 8, Terrain.Cobble);
  rockRow(b, 0, 8, 16, 4);
  // The way down stands open at the last leaf but two: its crossing is on the tile before it.
  for (let x = 5; x <= 10; x++) b.object(x, 8, x === 8 ? 'tile.cave_arch' : 'tile.sealed_gate');
  b.object(4, 8, 'tile.gate_pier').object(11, 8, 'tile.gate_pier');
  b.object(3, 2, 'tile.sign_post');
  b.object(12, 5, 'tile.crate').object(13, 5, 'tile.barrel');
  b.place('fixture.rest_point', 11, 2);
  return b.toStamp('wyrmstair_top');
}

/** The goat path's cairn and its rest hut (regions/04 section 5, A2). */
function goatCairn(): StampV2 {
  const b = new StampBuilder(14, 11);
  b.rect(4, 0, 6, 9, Terrain.Scree);
  b.building(1, 1, 5, 4, { roof: 'thatch', door: 3, label: 'rest hut' });
  b.object(9, 3, 'tile.cairn');
  b.place('fixture.rest_point', 5, 6);
  // The path goes on down the cliff to Saltreach, by a ladder at the lip. The crossing is on the tile
  // before it.
  rockRow(b, 0, 9, 14, 2);
  b.rect(4, 7, 1, 3, Terrain.Dirt).object(4, 9, 'tile.rope_ladder');
  b.object(3, 9, 'tile.gate_pier').object(5, 9, 'tile.gate_pier');
  return b.toStamp('goat_cairn');
}

/** The salt mine drift's mouth (regions/04 section 5, A3): a timbered door in the gorge's wall. */
function driftMouth(): StampV2 {
  const b = new StampBuilder(11, 8);
  b.rect(0, 3, 11, 5, Terrain.Slate);
  rockRow(b, 0, 0, 11, 3);
  b.object(4, 2, 'tile.pan_edge').object(6, 2, 'tile.pan_edge').object(5, 2, 'tile.cave_arch');
  b.object(2, 4, 'tile.sign_post').object(9, 4, 'tile.salt_heap');
  return b.toStamp('drift_mouth');
}

/** The sealed iron door's two leaves, in stamp tiles (the left one). */
export const IRON_DOOR = { x: 2, y: 3 } as const;

/** The west line's end (regions/04 section 7): a cutting into the Crown's scarp and an iron door. */
function ironDoor(): StampV2 {
  const b = new StampBuilder(14, 10, Terrain.Slate);
  rockRow(b, 0, 0, 14, 4);
  rockRow(b, 0, 4, 1, 5);
  rockRow(b, 0, 9, 14, 1);
  b.object(IRON_DOOR.x, IRON_DOOR.y, 'tile.iron_door_l');
  b.object(IRON_DOOR.x + 1, IRON_DOOR.y, 'tile.iron_door_r');
  b.detail(5, 5, 'tile.rubble_0').detail(8, 7, 'tile.rubble_1');
  return b.toStamp('iron_door_cutting');
}

/** Frostspine's peaks and the monastery on them, over Oathhold's north wall (section 7). */
function frostspineSight(): StampV2 {
  const b = new StampBuilder(1, 2);
  b.object(0, 0, 'tile.far_peaks').object(0, 1, 'tile.far_monastery');
  return b.toStamp('frostspine_sight');
}

/** The beast in the pass's blizzard (section 7): a shape out of reach, never a creature. */
function blizzardBeast(): StampV2 {
  const b = new StampBuilder(1, 1);
  b.object(0, 0, 'tile.blizzard_beast');
  return b.toStamp('blizzard_beast');
}

export const IRONVALE_STAMPS: readonly StampV2[] = [
  copperbottom(),
  numberNine(),
  mineHead(),
  quarryCut(),
  oldWorks(),
  cinderwell(),
  greatSpring(),
  warmPool(),
  oathhold(),
  highgateFront(),
  frostspineYard(),
  iceChimney(),
  passShelter(),
  wyrmstairTop(),
  goatCairn(),
  driftMouth(),
  ironDoor(),
  frostspineSight(),
  blizzardBeast(),
];
