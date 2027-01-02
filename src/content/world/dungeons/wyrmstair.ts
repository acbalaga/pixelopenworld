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
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate } from './parts';
import type { DungeonEdge } from './types';
import { POOL_FISH, WYRMSTAIR_ORIGIN } from './wyrmstairPool';
import { LOOKS } from './looks';

export { WYRMSTAIR_ORIGIN };
/** The mouth: the stair's door in the foot's wall (stamps/saltreach `WYRMSTAIR_DOOR`, foot at 200, 26). */
export const WYRMSTAIR_MOUTH = { x: 207, y: 29 } as const;
/** The landing yard's north door, into Ironvale's yard (stamp at 200, 2). */
export const WYRMSTAIR_YARD_DOOR = { x: 207, y: 6 } as const;
/** The goat path's top landing (path stamp at 248, 62), where the keepers' room opens. */
export const WYRMSTAIR_GOAT_DOOR = { x: 253, y: 69 } as const;

const ID = 'dungeon.wyrmstair';

const M = roomMaps({
  // The foot of the stair: the keepers' landing, and the Feeding Pool at its head (`POOL_ROOM_TILE`).
  w1: [
    '#############',
    '#####.A.#####',
    '##..g...g..##',
    '#...........#',
    '#..O.....O..#',
    '#.....p.....#',
    '#...........#',
    '#..O.....O..#',
    '#...........#',
    '#Z...k......#',
    '#..........r#',
    '##.........##',
    '#####.X.#####',
    '#############',
  ],
  // The flooded stair: a switchback, one lane at a time, with the sea in the well of it.
  w2: [
    '#############',
    '##.B.########',
    '##.........##',
    '#~~~~~~~...##',
    '#~~~~~~~...##',
    '##........###',
    '##...~~~~~~~#',
    '##.b.~~~~~~~#',
    '###........##',
    '#~~~~~~~...##',
    '#~~~~~~~.h.##',
    '##.........##',
    '##...~~~~~~~#',
    '##...~~~~~~~#',
    '###......k###',
    '#####.A.#####',
    '#############',
  ],
  // The coil gallery: Old Coil's body lies across the way, and slides as it breathes.
  w3: [
    '#############',
    '#####.C.#####',
    '##.........##',
    '#..O.....O..#',
    '#...........#',
    '#.3.........#',
    '#.4.........#',
    '##...g.g...##',
    '#.....b.....#',
    '##...g.g...##',
    '#.1.........#',
    '#.2.........#',
    '#...........#',
    '#..O.....O..#',
    '##.r.......##',
    '#####.B.#####',
    '#############',
  ],
  // Old Coil's arena, and the coils that sweep it.
  w4: [
    '#####################',
    '#########.D.#########',
    '#####...........#####',
    '###g..............###',
    '##1...............h##',
    '##2................##',
    '#.3.................#',
    '#...................#',
    '#...................#',
    '#...................#',
    '#.........e.........#',
    '#...................#',
    '#...................#',
    '#...................#',
    '#.4.................#',
    '##5................##',
    '##6................##',
    '###g............g.###',
    '#####...........#####',
    '#########.C.#########',
    '#####################',
  ],
  // The landing yard: shut until Old Coil is dealt with.
  w5: [
    '#############',
    '#####.Y.#####',
    '##.........##',
    '#..g.....g..#',
    '#...........#',
    '#####uv######',
    '#...........#',
    '#Z..O...O...#',
    '#...........#',
    '##.r.......##',
    '#####.D.#####',
    '#############',
  ],
  // The keepers' room. The only way in is the goat path.
  w6: [
    '###########',
    '##..h..t.##',
    '#l.......l#',
    '#...d.....#',
    '#.b.....r.#',
    '#.........#',
    '##.......##',
    '####.G.####',
    '###########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  {
    id: 'w1',
    col: 0,
    row: 0,
    ...M.size('w1'),
    keys: { p: 'fixture.wy_pool' },
    extra: { start: { x: 6, y: 10 } },
  },
  {
    id: 'w2',
    col: 1,
    row: 0,
    ...M.size('w2'),
    keys: { h: 'spawner.sdg_cave_shrieker' },
  },
  {
    id: 'w3',
    col: 2,
    row: 0,
    ...M.size('w3'),
    keys: {
      1: 'fixture.wy_coil_g1',
      2: 'fixture.wy_coil_g2',
      3: 'fixture.wy_coil_g3',
      4: 'fixture.wy_coil_g4',
    },
  },
  {
    id: 'w4',
    col: 0,
    row: 1,
    ...M.size('w4'),
    keys: {
      1: 'fixture.wy_coil_a1',
      2: 'fixture.wy_coil_a2',
      3: 'fixture.wy_coil_a3',
      4: 'fixture.wy_coil_b1',
      5: 'fixture.wy_coil_b2',
      6: 'fixture.wy_coil_b3',
      e: 'spawner.wy_coil',
      h: 'fixture.wy_chest_boss',
    },
  },
  {
    id: 'w5',
    col: 1,
    row: 1,
    ...M.size('w5'),
    keys: { u: 'fixture.wy_yard_gate_a', v: 'fixture.wy_yard_gate_b' },
  },
  {
    id: 'w6',
    col: 2,
    row: 1,
    ...M.size('w6'),
    keys: {
      h: 'fixture.wy_chest_secret',
      // Old writing (SR-F09).
      t: 'fixture.lore_sr_f09',
      d: 'desk',
      l: 'shelf',
      b: 'bunk',
    },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('w1', 'w2', 'A'), kind: 'open' },
  { ...M.join('w2', 'w3', 'B'), kind: 'open' },
  { ...M.join('w3', 'w4', 'C'), kind: 'open' },
  { ...M.join('w4', 'w5', 'D'), kind: 'open' },
  { ...M.join('w5', 'w1', 'Z'), kind: 'shortcut' },
];

/** One segment of a sweeping coil: a wall that rides east and back. */
const coil = (name: string, tiles: number, ticksPerTile: number): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'mover',
  dungeon: ID,
  sprite: 'prop.coil',
  size: 16,
  mover: {
    w: 1,
    h: 1,
    path: [
      [0, 0],
      [tiles, 0],
    ],
    ticksPerTile,
    pauseTicks: 40,
    stopFlag: 'cleared:boss.old_coil',
    wall: true,
  },
});

export const WYRMSTAIR_BUILT = defineDungeon({
  id: ID,
  prefix: 'wy',
  origin: WYRMSTAIR_ORIGIN,
  theme: 'wyrmstair',
  keys: {
    g: 'statue',
    b: 'spawner.sdg_barnacle_brute',
    k: 'spawner.sdg_saltcrab',
    r: 'fixture.rest_point',
  },
  rooms: ROOMS,
  edges: EDGES,
  mouth: {
    at: WYRMSTAIR_MOUTH,
    exit: M.at('w1', 'X'),
    kind: 'fixture.wy_mouth',
    exitKind: 'fixture.wy_exit',
    more: LOOKS.opening,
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
      tile: M.at('w5', 'Y'),
      at: WYRMSTAIR_YARD_DOOR,
      kind: 'fixture.wy_yard',
      outKind: 'fixture.wy_yard_out',
      look: LOOKS.steps,
    },
    {
      room: 'w6',
      tile: M.at('w6', 'G'),
      at: WYRMSTAIR_GOAT_DOOR,
      kind: 'fixture.wy_keepers',
      outKind: 'fixture.wy_keepers_out',
      look: LOOKS.stepsDirt,
    },
  ],
  parts: [
    {
      kind: 'fixture.wy_pool',
      type: 'pool',
      dungeon: ID,
      sprite: 'prop.feeding_pool',
      size: 16,
      pool: { fish: POOL_FISH, skill: 'skill.fishing', points: 30 },
    },
    // Gallery: slow coils lying across the way, a pair low and a pair high.
    ...[1, 2, 3, 4].map((n) => coil(`wy_coil_g${n}`, 8, n < 3 ? 30 : 24)),
    // Arena: two sweeps of three coils, one high and one low, out of step.
    ...[1, 2, 3].map((n) => coil(`wy_coil_a${n}`, 15, 20)),
    ...[1, 2, 3].map((n) => coil(`wy_coil_b${n}`, 15, 26)),
    ...['a', 'b'].map((k) =>
      gate(`wy_yard_gate_${k}`, undefined, { flagGate: 'cleared:boss.old_coil' }),
    ),
    chest(
      ID,
      'wy_chest_boss',
      {
        items: [
          { item: 'item.essence_tide', qty: 3 },
          { item: 'item.bone_shard', qty: 4 },
        ],
        coin: 300,
      },
      { needsFlag: 'cleared:boss.old_coil' },
    ),
    chest(ID, 'wy_chest_secret', { items: [{ item: 'item.essence_tide', qty: 2 }], coin: 180 }),
  ],
});
