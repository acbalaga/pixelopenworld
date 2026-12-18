/**
 * The Wyrmstair (POW-M8-06 part B2b, regions/03-saltreach section 8): the pass under Gullrock, from
 * the keepers' landing to the yard that looks on Ironvale. Old Coil, the regional boss, lives in
 * the arena at its head. Two ways past it:
 *
 * - The fight, in three phases: long tells from the water, coils dragged across the arena as
 *   moving walls, and a flooded cave fought from the surface.
 * - The Feeding Pool: five rare fish, each caught at its own tide and weather, fed to the pool;
 *   then the keepers' shanty sung at it. Old Coil sleeps and the coils stand still.
 *
 * Either way `cleared:boss.old_coil` is set, the same chest opens, and the landing yard's gate
 * lets the way north to Ironvale through. The keepers' room is the return secret: it has no door
 * inside the pass, only one at the top of the goat path.
 */
import type { FixtureDef } from '../fixtures';
import { Terrain } from '../tileset';
import { defineDungeon, type RoomSpec } from './build';
import type { DungeonEdge } from './types';
import { POOL_FISH, POOL_ROOM_TILE, WYRMSTAIR_ORIGIN } from './wyrmstairPool';

export { WYRMSTAIR_ORIGIN };
/** The mouth: the stair's door in the foot's wall (stamps/saltreach `WYRMSTAIR_DOOR`, foot at 200, 26). */
export const WYRMSTAIR_MOUTH = { x: 207, y: 29 } as const;
/** The landing yard's north door, into Ironvale's yard (stamp at 200, 2). */
export const WYRMSTAIR_YARD_DOOR = { x: 207, y: 6 } as const;
/** The goat path's top landing (path stamp at 248, 62), where the keepers' room opens. */
export const WYRMSTAIR_GOAT_DOOR = { x: 253, y: 69 } as const;

const WY = 'dungeon.wyrmstair';
const STONE = { floor: Terrain.Cobble } as const;

const row = (y: number, x0: number, x1: number, gaps: readonly number[] = []) =>
  Array.from({ length: x1 - x0 + 1 }, (_v, i): [number, number] => [x0 + i, y]).filter(
    ([x]) => !gaps.includes(x),
  );

const WYRMSTAIR_ROOMS: readonly RoomSpec[] = [
  {
    // The foot of the stair: the keepers' old landing, and the Feeding Pool at its head.
    id: 'w1',
    col: 0,
    row: 0,
    w: 28,
    h: 16,
    ...STONE,
    objects: [
      { x: POOL_ROOM_TILE.x, y: POOL_ROOM_TILE.y, kind: 'fixture.wy_pool' },
      { x: 4, y: 12, kind: 'fixture.rest_point' },
      { x: 20, y: 11, kind: 'spawner.sdg_saltcrab' },
    ],
    extra: { start: { x: 4, y: 3 } },
  },
  {
    // The flooded stair: a switchback of wet steps, one lane at a time.
    id: 'w2',
    col: 1,
    row: 0,
    w: 30,
    h: 14,
    ...STONE,
    walls: [...row(4, 1, 24), ...row(9, 5, 28)],
    objects: [
      { x: 14, y: 2, kind: 'spawner.sdg_barnacle_brute' },
      { x: 12, y: 7, kind: 'spawner.sdg_cave_shrieker' },
      { x: 20, y: 11, kind: 'spawner.sdg_saltcrab' },
    ],
  },
  {
    // The coil gallery: the first of Old Coil's body, lying across the passage and slow to move.
    id: 'w3',
    col: 2,
    row: 0,
    w: 26,
    h: 12,
    ...STONE,
    objects: [
      { x: 8, y: 3, kind: 'fixture.wy_coil_g1' },
      { x: 8, y: 4, kind: 'fixture.wy_coil_g2' },
      { x: 17, y: 7, kind: 'fixture.wy_coil_g3' },
      { x: 17, y: 8, kind: 'fixture.wy_coil_g4' },
      { x: 4, y: 9, kind: 'fixture.rest_point' },
      { x: 13, y: 6, kind: 'spawner.sdg_barnacle_brute' },
    ],
  },
  {
    // Old Coil's arena: a wide cave, a still pool in the middle, and coils that sweep across.
    id: 'w4',
    col: 0,
    row: 1,
    w: 30,
    h: 20,
    ...STONE,
    objects: [
      { x: 15, y: 9, kind: 'spawner.wy_coil' },
      { x: 3, y: 5, kind: 'fixture.wy_coil_a1' },
      { x: 3, y: 6, kind: 'fixture.wy_coil_a2' },
      { x: 3, y: 7, kind: 'fixture.wy_coil_a3' },
      { x: 3, y: 12, kind: 'fixture.wy_coil_b1' },
      { x: 3, y: 13, kind: 'fixture.wy_coil_b2' },
      { x: 3, y: 14, kind: 'fixture.wy_coil_b3' },
      { x: 26, y: 17, kind: 'fixture.wy_chest_boss' },
    ],
  },
  {
    // The landing yard: shut until Old Coil is dealt with, one gate across the way north.
    id: 'w5',
    col: 1,
    row: 1,
    w: 20,
    h: 12,
    ...STONE,
    walls: row(6, 1, 18, [9, 10]),
    objects: [
      { x: 9, y: 6, kind: 'fixture.wy_yard_gate_a' },
      { x: 10, y: 6, kind: 'fixture.wy_yard_gate_b' },
      { x: 4, y: 9, kind: 'fixture.rest_point' },
    ],
  },
  {
    // The keepers' room: no door inside the pass. The only way in is the goat path.
    id: 'w6',
    col: 2,
    row: 1,
    w: 16,
    h: 10,
    ...STONE,
    extra: { outsideOnly: true },
    objects: [
      { x: 8, y: 3, kind: 'fixture.wy_chest_secret' },
      // A fragment slot, empty (SR-F09). Lore arrives in M10.
      { x: 12, y: 4, kind: 'marker.fragment.sr_f09' },
      { x: 4, y: 6, kind: 'fixture.rest_point' },
    ],
  },
];

const open = (
  from: string,
  to: string,
  at: [number, number],
  arrive: [number, number],
): DungeonEdge => ({
  from,
  to,
  kind: 'open',
  at: { x: at[0], y: at[1] },
  arrive: { x: arrive[0], y: arrive[1] },
});

const WYRMSTAIR_EDGES: readonly DungeonEdge[] = [
  open('w1', 'w2', [26, 8], [1, 2]),
  open('w2', 'w3', [28, 11], [1, 5]),
  open('w3', 'w4', [14, 10], [15, 1]),
  open('w4', 'w5', [28, 10], [1, 8]),
];

/** One segment of a sweeping coil: a wall that rides east and back across the arena. */
const coil = (kind: string, to: readonly [number, number], ticksPerTile = 20): FixtureDef => ({
  kind,
  type: 'mover',
  dungeon: WY,
  sprite: 'prop.coil',
  size: 16,
  mover: {
    w: 1,
    h: 1,
    path: [[0, 0], to],
    ticksPerTile,
    pauseTicks: 40,
    stopFlag: 'cleared:boss.old_coil',
    wall: true,
  },
});

const WYRMSTAIR_PARTS: FixtureDef[] = [
  {
    kind: 'fixture.wy_pool',
    type: 'pool',
    dungeon: WY,
    sprite: 'prop.feeding_pool',
    size: 16,
    pool: { fish: POOL_FISH, skill: 'skill.fishing', points: 30 },
  },
  // Gallery: slow coils lying across the passage, two a side.
  coil('fixture.wy_coil_g1', [0, 4], 34),
  coil('fixture.wy_coil_g2', [0, 4], 34),
  coil('fixture.wy_coil_g3', [0, -4], 34),
  coil('fixture.wy_coil_g4', [0, -4], 34),
  // Arena: two sweeps of three coils, one high and one low, out of step.
  ...['a', 'b'].flatMap((l) =>
    [1, 2, 3].map((n) => coil(`fixture.wy_coil_${l}${n}`, [22, 0], l === 'a' ? 20 : 26)),
  ),
  ...['a', 'b'].map((k): FixtureDef => ({
    kind: `fixture.wy_yard_gate_${k}`,
    type: 'gate',
    dungeon: WY,
    sprite: 'prop.gate',
    size: 16,
    flagGate: 'cleared:boss.old_coil',
  })),
  {
    kind: 'fixture.wy_chest_boss',
    type: 'chest',
    dungeon: WY,
    sprite: 'prop.chest',
    size: 12,
    loot: {
      items: [
        { item: 'item.essence_tide', qty: 3 },
        { item: 'item.bone_shard', qty: 4 },
      ],
      coin: 300,
    },
    needsFlag: 'cleared:boss.old_coil',
  },
  {
    kind: 'fixture.wy_chest_secret',
    type: 'chest',
    dungeon: WY,
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.essence_tide', qty: 2 }], coin: 180 },
  },
];

export const WYRMSTAIR_BUILT = defineDungeon({
  id: WY,
  prefix: 'wy',
  origin: WYRMSTAIR_ORIGIN,
  rooms: WYRMSTAIR_ROOMS,
  edges: WYRMSTAIR_EDGES,
  mouth: {
    at: WYRMSTAIR_MOUTH,
    exit: { x: 4, y: 1 },
    kind: 'fixture.wy_mouth',
    exitKind: 'fixture.wy_exit',
  },
  def: {
    skills: [],
    entrance: 'w1',
    boss: 'boss.old_coil',
    region: 'saltreach',
    estMinutes: 35,
  },
  doors: [
    {
      room: 'w5',
      tile: { x: 9, y: 1 },
      at: WYRMSTAIR_YARD_DOOR,
      kind: 'fixture.wy_yard',
      outKind: 'fixture.wy_yard_out',
    },
    {
      room: 'w6',
      tile: { x: 8, y: 8 },
      at: WYRMSTAIR_GOAT_DOOR,
      kind: 'fixture.wy_keepers',
      outKind: 'fixture.wy_keepers_out',
    },
  ],
  parts: WYRMSTAIR_PARTS,
});
