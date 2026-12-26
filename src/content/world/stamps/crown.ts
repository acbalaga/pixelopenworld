import type { StampV2 } from '../../../sim/world/stamp';
import { ISLANDS, UNDERCITY, UNDER_SPOTS, stairFootKind } from '../drift';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { each } from './ironvale';

/*
 * The Crown's stamps (POW-M9-08, regions/08): the two gates, First Camp, the Cold Forge's square, the
 * Woodward's lodge and the Lightning House, the islands in the drift with the palace on the biggest, the
 * undercity under all of it, the pads the stones land beside, and the yards of the harder ways in. The
 * dungeons behind the fronts come with part B, so their doors are shut.
 */

/** A tall picture on its foot tile, with something solid under the rest of its foot. */
export function wide(
  b: StampBuilder,
  tile: string,
  x: number,
  y: number,
  half: number,
  deep = 1,
  even = false,
): void {
  const w = half * 2 + (even ? 0 : 1);
  b.claim(x - half, y - deep + 1, w, deep, tile);
  for (let j = 0; j < deep; j++)
    for (let i = 0; i < w; i++) b.object(x - half + i, y - j, 'tile.cr_solid');
  b.object(x, y, tile);
}

/** A rounded patch of ground with a slightly ragged edge. */
export function patch(
  b: StampBuilder,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  ground: number,
): void {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(b.h - 1, cy + ry); y++)
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(b.w - 1, cx + rx); x++) {
      // The edge swells and draws in slowly on the way round, so it reads as broken and not as noise.
      const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      const wob = 0.025 * Math.sin(a * 9 + rx) + 0.015 * Math.sin(a * 23 + ry);
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) + wob <= 1) b.ground(x, y, ground);
    }
}

const PAVE = Terrain.WhitePave;
const ROAD = Terrain.KingRoad;

/** A run of cream wall, two rows of top over a face, with broken ends. */
function wallRun(
  b: StampBuilder,
  x: number,
  y: number,
  w: number,
  o: { doors?: readonly number[]; windows?: readonly number[]; broken?: readonly number[] } = {},
): void {
  for (let i = 0; i < w; i++) {
    b.object(x + i, y, 'tile.wall_crown_top');
    const kind = o.doors?.includes(i)
      ? '_door'
      : o.windows?.includes(i)
        ? '_window'
        : o.broken?.includes(i)
          ? '_broken'
          : '';
    b.object(x + i, y + 1, `tile.wall_crown${kind}`);
  }
}

/** Cliff over a rectangle: a face along its foot and tops above it. */
function cliff(b: StampBuilder, x: number, y: number, w: number, h: number): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      b.ground(x + i, y + j, Terrain.StormRock);
      b.object(x + i, y + j, j >= h - 2 ? 'tile.crown_cliff' : 'tile.crown_cliff_top');
    }
}

// ---- The ways in

export const WEST_GATE_STONE = { x: 17, y: 5 } as const;

/** The western gate, at the top of the Mirror Stair, and the post of the man who still guards it. */
function westGate(): StampV2 {
  const b = new StampBuilder(26, 24, PAVE);
  for (const y of [0, 1, 22, 23])
    for (let x = 0; x < 9; x++) b.object(x, y, 'tile.crown_cliff_top');
  wallRun(b, 3, 5, 6, { windows: [2], broken: [5] });
  wallRun(b, 3, 17, 6, { broken: [4, 5] });
  b.rect(0, 10, 26, 5, ROAD);
  for (const y of [8, 16]) b.object(8, y, 'tile.crown_column').object(12, y, 'tile.crown_column');
  each(b, 'tile.crown_banner', [
    [10, 8],
    [10, 16],
  ]);
  each(b, 'tile.crown_lamp', [
    [14, 8],
    [14, 16],
    [20, 8],
    [20, 16],
  ]);
  b.place('fixture.waystone', WEST_GATE_STONE.x, WEST_GATE_STONE.y);
  b.place('fixture.rest_point', 21, 6);
  b.object(20, 18, 'tile.statue_footman').object(23, 18, 'tile.plinth_empty');
  b.detail(18, 19, 'tile.pave_weed_0').detail(6, 20, 'tile.pave_crack');
  b.object(12, 19, 'tile.chair_gilt');
  return b.toStamp('cr_west_gate');
}

export const EAST_GATE_STONE = { x: 8, y: 5 } as const;

/** The eastern gate, at the top of the Pilgrims' Way: snow blown in under an arch. */
function eastGate(): StampV2 {
  const b = new StampBuilder(28, 24, PAVE);
  for (const y of [0, 1, 22, 23])
    for (let x = 18; x < 28; x++) b.object(x, y, 'tile.crown_cliff_top');
  patch(b, 25, 12, 7, 8, Terrain.Snow);
  b.rect(0, 10, 28, 5, ROAD);
  wallRun(b, 16, 5, 6, { windows: [3], broken: [0] });
  wallRun(b, 16, 17, 6, { broken: [0, 1] });
  for (const y of [8, 16]) b.object(14, y, 'tile.crown_column').object(18, y, 'tile.crown_column');
  each(b, 'tile.crown_lamp', [
    [11, 8],
    [11, 16],
  ]);
  b.place('fixture.waystone', EAST_GATE_STONE.x, EAST_GATE_STONE.y);
  b.place('fixture.rest_point', 5, 7);
  b.object(4, 18, 'tile.crown_urn').object(8, 19, 'tile.crown_fountain');
  return b.toStamp('cr_east_gate');
}

/** A yard where a harder way comes out: rock on three sides, somewhere to sit, and a sign of how you came. */
function yard(id: string, deco: (b: StampBuilder) => void): StampV2 {
  const b = new StampBuilder(14, 11, Terrain.StormRock);
  cliff(b, 0, 0, 14, 4);
  b.place('fixture.rest_point', 11, 7);
  deco(b);
  return b.toStamp(id);
}

/** The back of Ironvale's iron door: a hall cut in the rock, the rail line, and a handle at last. */
function ironYard(): StampV2 {
  const b = new StampBuilder(32, 18, Terrain.UnderCobble);
  cliff(b, 0, 0, 32, 5);
  for (let y = 12; y < 18; y++)
    for (let x = 24; x < 32; x++) b.object(x, y, 'tile.crown_cliff_top');
  for (let y = 5; y < 12; y++) b.object(31, y, 'tile.crown_cliff_top');
  each(b, 'tile.under_lamp', [
    [18, 6],
    [26, 6],
  ]);
  // The door in the rock, and the tile before it where the way through is.
  b.ground(28, 4, Terrain.UnderCobble).clear(28, 4);
  b.place('fixture.cr_iron_door', 28, 4).place('fixture.cr_iron_door_open', 28, 4);
  b.object(12, 6, 'tile.fuel_store').object(14, 6, 'tile.fuel_store');
  b.place('fixture.rest_point', 10, 13);
  b.object(4, 12, 'tile.street_sign').object(20, 13, 'tile.crown_urn');
  return b.toStamp('cr_iron_yard');
}

// ---- The four places with people

/** First Camp: tents of whoever has made it this far, a fire, and a board. */
function firstCamp(): StampV2 {
  const b = new StampBuilder(30, 18);
  patch(b, 14.5, 9, 14, 8.6, Terrain.Dirt);
  for (const [v, x, y] of [
    [0, 5, 6],
    [1, 12, 4],
    [2, 19, 5],
    [1, 24, 9],
    [2, 6, 13],
  ] as const)
    wide(b, `tile.crown_tent_${v}`, x, y, 1);
  b.place('fixture.rest_point', 17, 14).place('prop.camp_pot', 15, 10);
  b.object(13, 9, 'tile.brazier');
  b.place('fixture.gd_fire', 13, 9);
  each(b, 'tile.crate', [
    [9, 9],
    [22, 13],
  ]);
  b.object(10, 9, 'tile.barrel').object(21, 13, 'tile.sign_post');
  each(b, 'tile.stump', [
    [11, 11],
    [16, 12],
    [12, 7],
  ]);
  return b.toStamp('cr_first_camp');
}

export const COLD_FORGE_SIZE = { w: 40, h: 36 } as const;
/** In the stamp's own tiles: the forge, the anvil, the Waystone, and the plots of the camp round it. */
export const COLD_FORGE_AT = {
  forge: { x: 20, y: 13 },
  anvil: { x: 27, y: 15 },
  stone: { x: 11, y: 10 },
  fire: { x: 20, y: 23 },
  pot: { x: 17, y: 23 },
  bed: { x: 9, y: 25 },
  chest: { x: 12, y: 25 },
  bench: { x: 29, y: 25 },
} as const;

/** The Cold Forge: a square with a forge as big as a house in the middle of it, and room to live. */
function coldForge(): StampV2 {
  const { w, h } = COLD_FORGE_SIZE;
  const b = new StampBuilder(w, h, Terrain.UnderCobble);
  b.rect(4, 4, w - 8, h - 8, PAVE);
  b.rect(0, 16, w, 5, ROAD);
  b.rect(18, 20, 4, h - 20, ROAD);
  // A colonnade along the north, half of it down.
  for (let x = 3; x < w; x += 5)
    b.object(x, 3, x % 10 === 3 ? 'tile.crown_column' : 'tile.crown_column_broken');
  // The corner that stayed dry: two walls and most of a roof.
  wallRun(b, 6, 21, 10, { windows: [2, 6], broken: [9] });
  for (let y = 23; y < 29; y++) b.object(6, y, 'tile.wall_crown_top');
  b.rect(7, 23, 9, 6, Terrain.Planks);
  // The benches' corner, with the old stores behind it.
  b.rect(26, 23, 8, 6, Terrain.Planks);
  each(b, 'tile.fuel_store', [
    [32, 10],
    [34, 10],
  ]);
  each(b, 'tile.white_logs', [
    [30, 10],
    [33, 23],
  ]);
  each(b, 'tile.crown_lamp', [
    [4, 14],
    [35, 14],
    [16, 27],
    [23, 27],
  ]);
  each(b, 'tile.statue_footman', [
    [6, 31],
    [12, 31],
    [28, 31],
  ]);
  b.object(33, 31, 'tile.plinth_empty');
  b.detail(9, 14, 'tile.pave_weed_0').detail(30, 29, 'tile.pave_weed_1');
  b.detail(24, 9, 'tile.pave_crack').detail(14, 8, 'tile.gold_leaves');
  const at = COLD_FORGE_AT;
  b.place('fixture.waystone', at.stone.x, at.stone.y);
  b.place('fixture.rest_point', 24, 25);
  // The forge: its bulk is always there, and which of its two faces it shows is the player's doing.
  wide(b, 'tile.cr_solid', at.forge.x, at.forge.y, 3, 4);
  b.place('fixture.cr_forge_cold', at.forge.x, at.forge.y);
  b.place('fixture.cr_forge_lit', at.forge.x, at.forge.y);
  b.place('fixture.crown_forge', at.anvil.x, at.anvil.y);
  // The camp, a piece at a time.
  b.place('fixture.cr_camp_pot', at.pot.x, at.pot.y);
  b.place('fixture.cr_camp_bed', at.bed.x, at.bed.y);
  b.place('fixture.cr_camp_chest', at.chest.x, at.chest.y);
  ['loom', 'bench', 'tinker'].forEach((k, i) =>
    b.place(`fixture.cr_camp_${k}`, at.bench.x - 2 + i * 2, at.bench.y),
  );
  ['table', 'rune'].forEach((k, i) =>
    b.place(`fixture.cr_camp_${k}`, at.bench.x - 1 + i * 2, at.bench.y + 2),
  );
  return b.toStamp('cr_cold_forge');
}

export const LODGE_STONE = { x: 17, y: 12 } as const;

/** The Woodward's lodge, in a clearing of the crownwood with the stacks drying round it. */
function woodwardLodge(): StampV2 {
  const b = new StampBuilder(26, 20);
  patch(b, 12.5, 10, 12, 9.5, Terrain.Grass);
  patch(b, 11, 11, 7, 5, Terrain.Dirt);
  wide(b, 'tile.woodward_lodge', 9, 8, 2, 2);
  each(b, 'tile.white_logs', [
    [15, 5],
    [16, 5],
    [17, 5],
    [4, 11],
  ]);
  b.place('fixture.waystone', LODGE_STONE.x, LODGE_STONE.y);
  b.place('fixture.rest_point', 13, 14);
  b.object(6, 13, 'tile.stump').object(19, 9, 'tile.fuel_store').object(5, 6, 'tile.barrel');
  for (const [x, y, v] of [
    [2, 5, 0],
    [22, 6, 1],
    [21, 15, 0],
    [4, 16, 1],
  ] as const)
    b.object(x, y, `tile.crownwood_${v}_trunk`).overhead(x, y, `tile.crownwood_${v}_canopy`);
  return b.toStamp('cr_lodge');
}

/** The Lightning House's height in tiles, for the landmark check. */
export const LIGHTNING_HOUSE_AT = { x: 12, y: 12 } as const;
export const LIGHTNING_HOUSE_HEIGHT = 11;

/** The Lightning House: a tower that is struck every storm on purpose, and the pens in its lee. */
function lightningHouse(): StampV2 {
  const b = new StampBuilder(26, 24);
  patch(b, 12.5, 13, 12, 10, Terrain.StormRock);
  patch(b, 12, 15, 6, 4, PAVE);
  const { x, y } = LIGHTNING_HOUSE_AT;
  wide(b, 'tile.lightning_house', x, y, 2, 3, true);
  each(b, 'tile.lightning_rod', [
    [4, 8],
    [20, 7],
    [21, 17],
  ]);
  for (const [cx, cy] of [
    [6, 9],
    [18, 9],
    [12, 19],
    [6, 17],
  ] as const)
    b.detail(cx, cy, 'tile.storm_scorch');
  b.fence(16, 14, 23, 14);
  b.fence(16, 14, 16, 19, [3]);
  b.fence(23, 14, 23, 19);
  b.fence(16, 19, 23, 19);
  b.object(19, 16, 'tile.hay_bale').object(8, 14, 'tile.barrel').object(5, 14, 'tile.kite_post');
  b.place('fixture.rest_point', 8, 18);
  return b.toStamp('cr_lightning_house');
}

// ---- The drift

/** An island: a rounded piece of the city, with a square cut into each side a stone lands beside. */
function island(
  id: string,
  size: { w: number; h: number },
  ground: number,
  docks: readonly { x: number; y: number; w: number; h: number }[],
  deco: (b: StampBuilder) => void,
): StampV2 {
  const b = new StampBuilder(size.w, size.h);
  patch(b, (size.w - 1) / 2, (size.h - 1) / 2, size.w / 2, size.h / 2, ground);
  for (const d of docks) b.rect(d.x, d.y, d.w, d.h, PAVE);
  for (const d of docks) b.detail(d.x + (d.w >> 1), d.y + (d.h >> 1), 'tile.stone_landing');
  deco(b);
  return b.toStamp(id);
}

/** The palace, in its island's own tiles. */
export const PALACE_AT = { x: 40, y: 36 } as const;
export const PALACE_HEIGHT = 11;
export const PALACE_STONE = { x: 48, y: 50 } as const;
export const PALACE_BOOK = { x: 34, y: 39 } as const;

/** The palace's island: the forecourt and its steps, a ballroom with no roof, a garden, and the back. */
function palace(): StampV2 {
  const { w, h } = ISLANDS.palace;
  const b = new StampBuilder(w, h);
  patch(b, 40, 34, 40, 34, Terrain.Grass);
  patch(b, 40, 36, 33, 27, PAVE);
  // The docks: west twice, north, east, and the ferry stage at the foot of the steps.
  for (const [x, y, dw, dh] of [
    [0, 31, 12, 7],
    [0, 41, 12, 6],
    [36, 0, 9, 12],
    [70, 29, 11, 8],
    [35, 58, 10, 11],
  ] as const)
    b.rect(x, y, dw, dh, PAVE);
  for (const [x, y] of [
    [2, 34],
    [2, 43],
    [40, 2],
    [78, 32],
    [39, 66],
  ] as const)
    b.detail(x, y, 'tile.stone_landing');
  // The way from the ferry to the doors.
  b.rect(37, 38, 6, 31, ROAD);
  wide(b, 'tile.crown_palace', PALACE_AT.x, PALACE_AT.y, 5, 5, true);
  // Its wings: the ballroom west, with weeds in it, and the glass garden east.
  wallRun(b, 14, 20, 19, { windows: [2, 5, 8, 11, 14], broken: [17, 18] });
  b.rect(15, 22, 17, 12, Terrain.GiltFloor);
  for (let y = 22; y < 34; y++) b.object(14, y, 'tile.wall_crown_top');
  for (const x of [17, 22, 27]) for (const y of [24, 31]) b.object(x, y, 'tile.gilt_pillar');
  each(b, 'tile.guest_table', [
    [19, 27],
    [25, 28],
  ]);
  each(b, 'tile.chair_gilt', [
    [18, 28],
    [24, 29],
    [29, 25],
  ]);
  for (const [x, y] of [
    [20, 30],
    [23, 25],
    [28, 32],
    [16, 26],
  ] as const)
    b.detail(x, y, (x & 1) === 0 ? 'tile.pave_weed_0' : 'tile.pave_weed_1');
  b.rect(49, 20, 17, 14, Terrain.Grass);
  patch(b, 57, 27, 4, 3, Terrain.Water);
  b.place('node.fishing_palace_pond', 57, 31);
  for (const [x, y] of [
    [50, 21],
    [53, 21],
    [61, 21],
    [64, 21],
    [50, 33],
    [64, 33],
  ] as const)
    b.object(x, y, 'tile.hedge_spire');
  for (const x of [55, 57, 59]) b.object(x, 21, 'tile.hedge_block');
  b.object(51, 27, 'tile.hedge_stag').object(63, 27, 'tile.hedge_ball');
  // The forecourt.
  b.object(30, 48, 'tile.crown_fountain').object(50, 45, 'tile.statue_king');
  for (const y of [44, 50, 56]) b.object(35, y, 'tile.crown_lamp').object(44, y, 'tile.crown_lamp');
  each(b, 'tile.statue_footman', [
    [33, 42],
    [46, 42],
    [33, 53],
    [46, 53],
  ]);
  b.object(33, 39, 'tile.guest_table');
  b.place('fixture.waystone', PALACE_STONE.x, PALACE_STONE.y);
  b.place('fixture.rest_point', 27, 52);
  // Two parterres that were all one shape once, a balustrade round the forecourt, and what fell.
  for (const [px, py] of [
    [20, 50],
    [54, 50],
  ] as const) {
    b.rect(px, py, 9, 7, Terrain.Grass);
    for (let i = 0; i < 9; i++)
      if (i !== 4)
        for (const j of [0, 6])
          b.object(px + i, py + j, i % 4 === 0 ? 'tile.hedge_ball' : 'tile.hedge_block');
    for (const j of [1, 2, 4, 5])
      b.object(px, py + j, 'tile.hedge_block').object(px + 8, py + j, 'tile.hedge_block');
    b.object(px + 4, py + 3, 'tile.crown_urn');
  }
  for (const x0 of [24, 48])
    for (let k = 0; k <= 8; k++)
      b.object(x0 + k, 37, k % 8 === 0 ? 'tile.balustrade_post' : 'tile.balustrade_h');
  for (const [x, y] of [
    [18, 38],
    [62, 39],
    [28, 14],
    [52, 14],
    [40, 16],
  ] as const)
    b.object(x, y, (x + y) % 2 ? 'tile.crown_column' : 'tile.crown_column_broken');
  for (const [x, y] of [
    [24, 42],
    [58, 44],
    [34, 60],
    [48, 58],
    [30, 18],
    [44, 13],
    [16, 38],
  ] as const)
    b.detail(x, y, `tile.pave_${(['weed_0', 'weed_1', 'crack'] as const)[(x + y) % 3]}`);
  // Behind it, a kitchen yard and what was the coal door.
  each(b, 'tile.crown_urn', [
    [34, 14],
    [47, 14],
    [20, 44],
    [60, 44],
  ]);
  b.object(48, 30, 'tile.great_dresser').object(33, 26, 'tile.fuel_store');
  return b.toStamp('cr_palace');
}

/** The Keep in Pieces' island: one piece of a castle that came apart, and the only door still on it. */
function keepFront(): StampV2 {
  const { w, h } = ISLANDS.keep;
  const b = new StampBuilder(w, h);
  patch(b, 20, 14, 20, 14, PAVE);
  patch(b, 20, 15, 12, 8, Terrain.UnderCobble);
  for (const [x, y, dw, dh] of [
    [0, 10, 8, 7],
    [34, 11, 7, 7],
    [16, 22, 9, 7],
    [8, 0, 9, 8],
  ] as const)
    b.rect(x, y, dw, dh, PAVE);
  for (const [x, y] of [
    [2, 13],
    [38, 14],
    [20, 27],
    [12, 1],
  ] as const)
    b.detail(x, y, 'tile.stone_landing');
  wide(b, 'tile.keep_front', 21, 12, 3, 3);
  each(b, 'tile.crown_column_broken', [
    [12, 9],
    [31, 9],
    [30, 19],
  ]);
  b.object(12, 18, 'tile.statue_footman').object(28, 21, 'tile.crown_rock_1');
  b.place('fixture.rest_point', 13, 13);
  return b.toStamp('cr_keep');
}

export const HIGH_STONE = { x: 4, y: 3 } as const;

/** What each of the small islands was. */
const SMALL_ISLANDS: readonly StampV2[] = [
  island(
    'cr_island_a',
    ISLANDS.a,
    PAVE,
    [
      { x: 0, y: 3, w: 4, h: 5 },
      { x: 5, y: 0, w: 5, h: 4 },
      { x: 9, y: 3, w: 4, h: 5 },
    ],
    (b) => {
      // A bandstand's floor, and one chair somebody still sits on.
      b.object(4, 8, 'tile.chair_gilt').object(8, 8, 'tile.crown_column_broken');
      b.detail(6, 6, 'tile.pave_weed_0');
    },
  ),
  island(
    'cr_island_b',
    ISLANDS.b,
    Terrain.UnderCobble,
    [
      { x: 0, y: 3, w: 4, h: 5 },
      { x: 3, y: 6, w: 6, h: 4 },
      { x: 8, y: 2, w: 4, h: 5 },
    ],
    (b) => {
      b.object(5, 2, 'tile.wall_crown_broken').object(6, 2, 'tile.wall_crown_window');
      b.object(9, 7, 'tile.crown_lamp');
    },
  ),
  island(
    'cr_island_c',
    ISLANDS.c,
    Terrain.StormRock,
    [
      { x: 0, y: 3, w: 4, h: 5 },
      { x: 10, y: 3, w: 4, h: 5 },
    ],
    (b) => {
      b.object(6, 3, 'tile.storm_spire_0').object(8, 8, 'tile.crown_rock_1');
      b.detail(7, 5, 'tile.storm_scorch');
    },
  ),
  island(
    'cr_island_e',
    ISLANDS.e,
    Terrain.Grass,
    [
      { x: 0, y: 4, w: 4, h: 5 },
      { x: 9, y: 4, w: 4, h: 5 },
    ],
    (b) => {
      b.object(5, 3, 'tile.hedge_block').object(6, 3, 'tile.hedge_block');
      b.object(7, 3, 'tile.hedge_ball').object(6, 9, 'tile.crown_urn');
    },
  ),
  island(
    'cr_island_s',
    ISLANDS.s,
    PAVE,
    [
      { x: 4, y: 5, w: 5, h: 4 },
      { x: 7, y: 2, w: 4, h: 5 },
    ],
    (b) => {
      b.object(3, 3, 'tile.street_sign').object(5, 2, 'tile.crown_lamp');
      b.detail(4, 4, 'tile.pave_crack');
    },
  ),
  island('cr_high_isle', ISLANDS.waystone, PAVE, [{ x: 5, y: 2, w: 3, h: 4 }], (b) => {
    b.place('fixture.waystone', HIGH_STONE.x, HIGH_STONE.y);
    b.place('fixture.rest_point', 2, 4);
  }),
];

/** Hester's stone: a house, a garden, and a plank to the shore that somebody keeps mended. */
function hesterStone(): StampV2 {
  const { w } = ISLANDS.hester;
  const b = new StampBuilder(w, 24);
  patch(b, 5.5, 4.5, 6, 5, Terrain.Grass);
  b.rect(4, 7, 4, 3, PAVE);
  b.rect(5, 10, 2, 14, Terrain.Planks);
  for (const x of [4, 7]) for (let y = 10; y < 24; y++) b.ground(x, y, Terrain.Sky);
  wide(b, 'tile.hester_house', 5, 4, 1);
  b.object(9, 6, 'tile.kite_post').object(2, 6, 'tile.crown_urn');
  b.place('fixture.rest_point', 9, 4);
  return b.toStamp('cr_hester');
}

/** A pad of paving at the land's edge where a stone lands, with open air kept clear before it. */
function pad(id: string, side: 'e' | 'w' | 'n'): StampV2 {
  if (side === 'n') {
    const b = new StampBuilder(9, 16, PAVE);
    b.rect(0, 0, 9, 6, Terrain.Sky);
    b.detail(4, 6, 'tile.stone_landing');
    b.object(0, 8, 'tile.crown_lamp').object(8, 8, 'tile.balustrade_post');
    return b.toStamp(id);
  }
  const b = new StampBuilder(16, 7, PAVE);
  const west = side === 'w'; // land on the west, air on the east
  b.rect(west ? 10 : 0, 0, 6, 7, Terrain.Sky);
  b.detail(west ? 9 : 6, 3, 'tile.stone_landing');
  b.object(west ? 7 : 8, 0, 'tile.crown_lamp').object(west ? 7 : 8, 6, 'tile.balustrade_post');
  return b.toStamp(id);
}

/** The head of a stair down to the undercity: a square of cobbles with a sign that still says where. */
function stairHead(): StampV2 {
  const b = new StampBuilder(5, 5, Terrain.UnderCobble);
  b.object(0, 0, 'tile.street_sign').object(4, 0, 'tile.under_lamp');
  return b.toStamp('cr_stair_head');
}

// ---- The undercity

/**
 * The streets under the drift: ten blocks by four with a canal down the middle, dark and cool. Eight
 * squares are left open where people land, each with a stair up at its side.
 */
function undercity(): StampV2 {
  const { w, h } = UNDERCITY;
  const b = new StampBuilder(w, h, Terrain.UnderCobble);
  const top = (x: number, y: number): void => void b.object(x, y, 'tile.wall_crown_top');
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) top(x, y);
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) top(x, y);
  const local = UNDER_SPOTS.map((s) => ({
    ...s,
    x: s.land.x - UNDERCITY.x,
    y: s.land.y - UNDERCITY.y,
  }));
  const [BW, BH] = [14, 12];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = [3 + 19 * i, 4 + 17 * j];
      const s = local.find((p) => p.x >= x0 && p.x < x0 + BW && p.y >= y0 && p.y < y0 + BH);
      const roll = (Math.imul(i + 3, 7919) ^ Math.imul(j + 5, 104729)) >>> 0;
      if (s) {
        // A square: paving, a lamp each side, the shop fronts behind it, and its stair.
        b.rect(x0, y0, BW, BH, PAVE);
        wallRun(b, x0, y0, BW, { windows: [1, 3, 10, 12], doors: [6] });
        b.object(x0, y0 + BH - 1, 'tile.under_lamp').object(x0 + BW - 1, y0 + 6, 'tile.under_lamp');
        b.object(x0 + 1, y0 + 4, 'tile.street_sign');
        b.detail(s.x, s.y, 'tile.stone_landing');
        b.place(stairFootKind(s.id), s.foot.x - UNDERCITY.x, s.foot.y - UNDERCITY.y);
        continue;
      }
      if (roll % 5 === 0) {
        // A block with its front off: rooms to walk through.
        b.rect(x0, y0, BW, BH, Terrain.Planks);
        wallRun(b, x0, y0, BW, { windows: [2, 5, 8, 11] });
        for (let y = y0 + 2; y < y0 + BH; y++) {
          if (y !== y0 + 6) top(x0, y);
          if (y !== y0 + 8) top(x0 + BW - 1, y);
        }
        b.object(x0 + 4, y0 + 5, 'tile.wall_crown_broken').object(
          x0 + 9,
          y0 + 7,
          'tile.great_dresser',
        );
        b.object(x0 + 3, y0 + 9, 'tile.guest_table').object(x0 + 10, y0 + 4, 'tile.crown_rock_1');
        continue;
      }
      // No two blocks are quite the same size, and some run on over the street beside them: the houses
      // hold the vault up, so their middles are rock.
      const [l, r, t, d] = [roll % 3, (roll >> 3) % 3, (roll >> 5) % 3, (roll >> 7) % 2];
      const joined =
        i < 9 &&
        (roll >> 9) % 3 === 0 &&
        !local.some((p) => p.x > x0 + BW && p.x < x0 + 33 && p.y >= y0 && p.y < y0 + BH);
      const [xa, xb] = [x0 + l, joined ? x0 + BW + 5 : x0 + BW - 1 - r];
      const [ya, yb] = [y0 + t, y0 + BH - 1 - d];
      for (let y = ya; y < yb; y++)
        for (let x = xa; x <= xb; x++)
          if (y === ya || x === xa || x === xb || y === yb - 1) top(x, y);
          else b.object(x, y, 'tile.crown_cliff_top');
      for (let x = xa; x <= xb; x++) {
        const k = x - xa;
        const kind =
          k === 3 + (roll % 3) || k === 10 ? '_door' : (k + j) % 3 === 1 ? '_window' : '';
        b.object(x, yb, `tile.wall_crown${kind}`);
      }
    }
  // The canal, with a bridge at every street.
  for (let x = 1; x < w - 1; x++) {
    const street = (x + 2) % 19 < 5 || x < 3 || x > w - 4;
    for (let y = 34; y <= 36; y++) b.ground(x, y, street ? Terrain.Planks : Terrain.Water);
  }
  for (let i = 0; i < 9; i++)
    for (const y of [18, 52]) if ((i + y) % 3 === 0) b.object(19 + 19 * i, y, 'tile.under_lamp');
  for (const x of [46, 122, 160]) b.place('node.fishing_flooded_street', x, 33);
  // A cellar door in the wall by the north street: the Wet Streets (POW-M9-08 part B).
  b.object(100, 1, 'tile.cliff_door');
  return b.toStamp('cr_undercity');
}

// ---- The dungeons' fronts, and what stands in the courts

function front(
  id: string,
  tile: string,
  w: number,
  half: number,
  deep: number,
  deco: (b: StampBuilder) => void,
): StampV2 {
  const b = new StampBuilder(w, 18, PAVE);
  const mid = w >> 1;
  b.rect(mid - 2, 8, 4, 10, ROAD);
  wide(b, tile, mid, 8, half, deep);
  b.object(mid - 4, 11, 'tile.crown_lamp').object(mid + 4, 11, 'tile.crown_lamp');
  deco(b);
  return b.toStamp(id);
}

/** A block of the old courts: walls with nothing behind them. */
function courtRuin(id: string, w: number, h: number, v: number): StampV2 {
  const b = new StampBuilder(w, h, v === 1 ? Terrain.GiltFloor : PAVE);
  wallRun(b, 0, 0, w, { windows: [2, 5, 8].filter((x) => x < w), broken: [w - 1, w - 2] });
  for (let y = 2; y < h; y++) {
    if (y !== h - 4 && y !== h - 5) b.object(0, y, 'tile.wall_crown_top');
    if (v !== 2 && y < h - 5) b.object(w - 1, y, 'tile.wall_crown_top');
  }
  if (v === 0)
    each(b, 'tile.statue_footman', [
      [4, 5],
      [8, 5],
      [12, 5],
    ]);
  if (v === 1)
    each(b, 'tile.gilt_pillar_scraped', [
      [4, 5],
      [9, 5],
      [4, 9],
      [9, 9],
    ]);
  if (v === 2) b.object(6, 6, 'tile.crown_fountain').object(10, 9, 'tile.crown_urn');
  b.detail(3, h - 2, 'tile.pave_weed_1').detail(7, h - 3, 'tile.pave_crack');
  return b.toStamp(id);
}

/** Six pillars of storm rock in a ring round a rod: where lightning likes to come down. */
function spireRing(): StampV2 {
  const b = new StampBuilder(15, 13, Terrain.StormRock);
  for (let k = 0; k < 6; k++) {
    const t = (k * Math.PI) / 3;
    b.object(
      Math.round(7 + 6 * Math.cos(t)),
      Math.round(6 + 5 * Math.sin(t)),
      `tile.storm_spire_${k & 1}`,
    );
  }
  b.object(7, 6, 'tile.lightning_rod')
    .detail(6, 7, 'tile.storm_scorch')
    .detail(8, 5, 'tile.storm_scorch');
  return b.toStamp('cr_spire_ring');
}

/** The edge of the scarp over Dawnmeadow: a kite post, and a very long way down. */
function longGlide(): StampV2 {
  const b = new StampBuilder(14, 10, PAVE);
  b.rect(0, 7, 14, 3, Terrain.Sky);
  for (const x of [0, 1, 2, 3, 9, 10, 11, 12, 13])
    b.object(x, 6, x === 3 || x === 9 ? 'tile.balustrade_post' : 'tile.balustrade_h');
  b.object(3, 3, 'tile.kite_post').object(11, 3, 'tile.kite_post');
  for (const x of [5, 6, 7]) b.place('fixture.cr_long_glide', x, 6);
  b.place('fixture.rest_point', 7, 2);
  return b.toStamp('cr_long_glide');
}

export const CROWN_STAMPS: readonly StampV2[] = [
  westGate(),
  eastGate(),
  yard('cr_climb_top', (b) => {
    b.object(2, 5, 'tile.kite_post').object(4, 5, 'tile.crate');
  }),
  yard('cr_read_gate', (b) => {
    b.object(5, 4, 'tile.crown_column').object(9, 4, 'tile.crown_column');
    b.object(2, 8, 'tile.crown_urn');
  }),
  yard('cr_rope_top', (b) => {
    b.object(5, 4, 'tile.kite_post').object(9, 4, 'tile.kite_post').object(3, 7, 'tile.barrel');
  }),
  yard('cr_tunnel_mouth', (b) => {
    b.object(5, 4, 'tile.under_lamp').object(9, 4, 'tile.under_lamp');
    b.object(3, 7, 'tile.white_logs');
  }),
  ironYard(),
  firstCamp(),
  coldForge(),
  woodwardLodge(),
  lightningHouse(),
  palace(),
  keepFront(),
  ...SMALL_ISLANDS,
  hesterStone(),
  pad('cr_pad_e', 'e'),
  pad('cr_pad_w', 'w'),
  pad('cr_pad_n', 'n'),
  stairHead(),
  undercity(),
  front('cr_garrison_front', 'tile.garrison_front', 26, 3, 3, (b) => {
    each(b, 'tile.statue_footman', [
      [3, 13],
      [6, 13],
      [19, 13],
      [22, 13],
      [3, 16],
      [22, 16],
    ]);
    each(b, 'tile.plinth_empty', [
      [6, 16],
      [19, 16],
    ]);
  }),
  front('cr_evening_front', 'tile.evening_front', 24, 3, 3, (b) => {
    each(b, 'tile.hedge_spire', [
      [3, 12],
      [20, 12],
    ]);
    each(b, 'tile.hedge_ball', [
      [3, 15],
      [20, 15],
    ]);
    b.object(6, 14, 'tile.guest_table').object(17, 14, 'tile.chair_gilt');
  }),
  courtRuin('cr_ruin_a', 17, 13, 0),
  courtRuin('cr_ruin_b', 14, 14, 1),
  courtRuin('cr_ruin_c', 15, 13, 2),
  spireRing(),
  longGlide(),
];
