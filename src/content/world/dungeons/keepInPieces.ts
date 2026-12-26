/**
 * The Keep in Pieces (POW-M9-08 part B, regions/08-the-crown): a castle that came apart and stayed up. Idea:
 * its rooms hang on chains, and you winch one along till it meets the next. Twist: the room you are
 * standing in can move too, with you and everything in it.
 *
 * - The porch (teach): one floor, one winch, one gap.
 * - The well: the hub, round the hole the middle of the castle fell out of.
 * - The travelling room (west): four landings, and the winch is aboard.
 * - The chain loft: four chains and three floors, and each chain moves two of them.
 * - The stores (east): a crate that has to go where you can't push it.
 * - The gate court (boss): the Gatekeeper's Stone pulls the floor up to mend itself. Winch the nearest
 *   piece away from under it. Without a fight: set the stone back in the top of its arch (Stone 60).
 * - The other landing (return secret): the loft's chains meet in two places, not one.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { hung, winch } from './crownParts';
import { roomMaps } from './draw';
import { block, chest, gate, lever, plate, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.keep_in_pieces';
export const KEEP_ORIGIN = { x: 0, y: 16 * 32 } as const;

const M = roomMaps({
  // The porch (teach).
  k1: [
    '##############',
    '######A#######',
    '#####...######',
    '##f_________##',
    '##__________##',
    '##__________##',
    '##..........##',
    '##..........##',
    '##.w.....n..##',
    '####......####',
    '#####....#####',
    '######X#######',
    '##############',
  ],
  // The well.
  k2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####................####',
    '###..k...______...k..###',
    '###......______......###',
    '#B.......______.......C#',
    '###......______......###',
    '###......______......###',
    '####....r....n......####',
    '######............######',
    '########........########',
    '###########A############',
    '########################',
  ],
  // The travelling room: round from the east landing by the south and the west to the north.
  k3: [
    '################',
    '#######.h.######',
    '####_________###',
    '####_________###',
    '####_________###',
    '####______f__..#',
    '#G.g_______z_.B#',
    '####_________c.#',
    '####_________###',
    '####_________###',
    '####_________###',
    '#######.v.######',
    '################',
  ],
  // The chain loft: floors in three bands, and two landings beyond them.
  k4: [
    '##############',
    '###S.#.l######',
    '###..#..######',
    '###______p_###',
    '###________###',
    '###______q_###',
    '###________###',
    '###o_______###',
    '###________###',
    '##........h.##',
    '##.a.b.c.d..##',
    '##.......n..G#',
    '##..........##',
    '##############',
  ],
  // The stores.
  k5: [
    '################',
    '################',
    '######..p..gv###',
    '######.....#####',
    '#####________###',
    '##.c.________###',
    '##...________###',
    '##...f_______###',
    '##.b.________..#',
    '#C...________.h#',
    '##...__w_____..#',
    '##.k.________..#',
    '##.z.________###',
    '################',
  ],
  // The gate court: four pieces of floor on chains, and a winch by each.
  k6: [
    '##########################',
    '#######............#######',
    '####..................####',
    '##.1..................2.##',
    '##......................##',
    '##....s............s....##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##....s............s....##',
    '##.3..................4.##',
    '###......n....q..h....####',
    '###########D##############',
    '##########################',
  ],
  // The other landing.
  k7: [
    '############',
    '####...#####',
    '###..h..####',
    '##.......###',
    '#S...n...###',
    '##.......###',
    '####...#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.kp_${n}`;
const STONE = 'spawner.crd_loose_stone';
const HAWK = 'spawner.crd_rift_hawk';
/** The winches of the gate court, and the piece of floor each moves, in tiles from the middle. */
export const KEEP_SLABS = [
  { lever: k('slab_1'), at: [-7, -4] },
  { lever: k('slab_2'), at: [6, -4] },
  { lever: k('slab_3'), at: [-7, 4] },
  { lever: k('slab_4'), at: [6, 4] },
] as const;

const SPECS: readonly RoomSpec[] = [
  {
    id: 'k1',
    col: 0,
    row: 0,
    ...M.size('k1'),
    keys: { f: `_${k('floor_porch')}`, w: k('winch_porch'), n: k('board_porch') },
  },
  {
    id: 'k2',
    col: 1,
    row: 0,
    ...M.size('k2'),
    keys: {
      t: k('bar_a'),
      u: k('bar_b'),
      n: k('board_well'),
      k: 'spawner.crd_gargoyle',
      r: 'fixture.rest_point',
    },
  },
  {
    id: 'k3',
    col: 2,
    row: 0,
    ...M.size('k3'),
    keys: {
      f: `_${k('floor_room')}`,
      z: `_${k('winch_aboard')}`,
      c: k('winch_landing'),
      g: k('gate_west'),
      v: k('lever_south'),
      h: k('chest_north'),
    },
  },
  {
    id: 'k4',
    col: 0,
    row: 1,
    ...M.size('k4'),
    keys: {
      o: `_${k('floor_near')}`,
      q: `_${k('floor_mid')}`,
      p: `_${k('floor_far')}`,
      a: k('chain_1'),
      b: k('chain_2'),
      c: k('chain_3'),
      d: k('chain_4'),
      l: k('lever_loft'),
      n: k('board_loft'),
      h: HAWK,
    },
    extra: { reset: true },
  },
  {
    id: 'k5',
    col: 1,
    row: 1,
    ...M.size('k5'),
    keys: {
      f: `_${k('floor_stores')}`,
      w: `_${k('winch_stores')}`,
      c: k('winch_bank'),
      b: k('crate'),
      p: k('plate_stores'),
      g: k('gate_stores'),
      v: k('lever_stores'),
      h: k('chest_stores'),
      k: STONE,
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 'k6',
    col: 2,
    row: 1,
    ...M.size('k6'),
    keys: {
      '1': k('slab_1'),
      '2': k('slab_2'),
      '3': k('slab_3'),
      '4': k('slab_4'),
      s: k('slab'),
      q: k('keystone'),
      n: k('board_court'),
      w: 'spawner.kp_gate_stone',
      h: k('chest_boss'),
    },
  },
  {
    id: 'k7',
    col: 2,
    row: 0.625,
    ...M.size('k7'),
    keys: { h: k('chest_landing'), n: k('board_landing') },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('k1', 'k2', 'A'), kind: 'open' },
  { ...M.join('k2', 'k3', 'B'), kind: 'open' },
  { ...M.join('k2', 'k5', 'C'), kind: 'open' },
  { ...M.join('k2', 'k6', 'D'), kind: 'open' },
  { ...M.join('k3', 'k4', 'G'), kind: 'open' },
  { ...M.join('k4', 'k7', 'S'), kind: 'open' },
];

/** The winch aboard the travelling room and its handle on the landing are one chain. */
const ROUND = { twin: 'kp_room' } as const;
const STORES = { twin: 'kp_stores' } as const;

const PARTS: FixtureDef[] = [
  winch('kp_winch_porch', 2),
  hung('kp_floor_porch', 'kp_winch_porch', 3, 3, [
    [0, 0],
    [3, 0],
  ]),
  reading('kp_board_porch', 'stone'),
  gate('kp_bar_a', 'kp_lever_loft'),
  gate('kp_bar_b', 'kp_lever_stores'),
  reading('kp_board_well', 'stone'),
  // The travelling room.
  hung('kp_floor_room', 'kp_winch_aboard', 3, 3, [
    [0, 0],
    [-3, 3],
    [-6, 0],
    [-3, -3],
  ]),
  winch('kp_winch_aboard', 4, { ...ROUND, rides: k('floor_room') }),
  winch('kp_winch_landing', 4, ROUND),
  lever('kp_lever_south', { latch: true }),
  gate('kp_gate_west', 'kp_lever_south'),
  chest(ID, 'kp_chest_north', { items: [{ item: 'item.skystone_ore', qty: 6 }], coin: 300 }),
  // The loft. Each chain moves two floors, a landing's width at a time.
  ...[1, 2, 3, 4].map((n) => lever(`kp_chain_${n}`, { sprite: `prop.kp_chain_${n}` })),
  hung('kp_floor_near', ['kp_chain_1', 'kp_chain_2'], 2, 2, [
    [0, 0],
    [3, 0],
    [6, 0],
  ]),
  hung('kp_floor_mid', ['kp_chain_2', 'kp_chain_3'], 2, 2, [
    [0, 0],
    [-6, 0],
    [-3, 0],
  ]),
  hung('kp_floor_far', ['kp_chain_3', 'kp_chain_4'], 2, 2, [
    [0, 0],
    [-6, 0],
    [-3, 0],
  ]),
  lever('kp_lever_loft', { latch: true }),
  reading('kp_board_loft', 'mural'),
  // The stores.
  hung('kp_floor_stores', 'kp_winch_stores', 3, 4, [
    [0, 0],
    [2, -3],
    [5, 1],
  ]),
  winch('kp_winch_stores', 3, { ...STORES, rides: k('floor_stores') }),
  winch('kp_winch_bank', 3, STORES),
  block('kp_crate', `${ID}.k5`, 'kp_gate_stores'),
  plate('kp_plate_stores'),
  gate('kp_gate_stores', 'kp_plate_stores'),
  lever('kp_lever_stores', { latch: true }),
  chest(ID, 'kp_chest_stores', { items: [{ item: 'item.gold_wire', qty: 8 }], coin: 300 }),
  // The gate court.
  { kind: k('slab'), type: 'decor', sprite: 'prop.kp_slab', size: 0, flat: true },
  ...['1', '2', '3', '4'].map((n) =>
    lever(`kp_slab_${n}`, { sprite: 'prop.kp_winch', runs: 45, perVisit: true, dungeon: ID }),
  ),
  skilled('kp_keystone', 'stone', 60, { sprite: 'prop.kp_keystone', perVisit: true, dungeon: ID }),
  reading('kp_board_court', 'stone'),
  reading('kp_board_landing', 'ledger'),
  chest(ID, 'kp_chest_landing', { items: [{ item: 'item.star_sapphire', qty: 2 }], coin: 640 }),
  chest(
    ID,
    'kp_chest_boss',
    {
      items: [
        { item: 'item.skysteel_ingot', qty: 3 },
        { item: 'item.essence_stone_pure', qty: 2 },
      ],
      coin: 760,
    },
    { needsFlag: 'cleared:boss.gate_stone' },
  ),
];

/** The Keep in Pieces: its mouth is the one door still on the castle, out on its island. */
export function keepInPiecesAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'kp',
    origin: KEEP_ORIGIN,
    theme: 'keep',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('k1', 'X'),
      kind: 'fixture.kp_mouth',
      exitKind: 'fixture.kp_exit',
    },
    def: {
      skills: ['skill.stone'],
      entrance: 'k1',
      boss: 'boss.gate_stone',
      region: 'crown',
      estMinutes: 38,
    },
    parts: PARTS,
  });
}
