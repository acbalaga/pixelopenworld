/**
 * The Still (POW-M9-03 part A, regions/05-sunken-mire section 8): an abandoned potion works, half
 * sunk. Idea: mix and pour. Taps feed a pouring lever, and the right mix clears the bad water ahead.
 * A wrong one goes up in a cloud that hurts everything in it, creatures too.
 *
 * - The mash house (teach): two taps and one board.
 * - The pipe room: three taps, and Vat Slimes standing where the cloud goes.
 * - The coppers: the hub. The way to the boiler room opens from the spirit store.
 * - The spirit store: two boards that disagree. One has a line struck through.
 * - The boiler room (boss): Old Proof drinks whatever tap stands open before it strikes, and what it
 *   drank decides what it spits. Without a fight: brew a sleeper at the bench (Alchemy 50) and pour it.
 * - The cold cellar (return secret): behind the coppers' wall, through a pipe that needs a dive.
 *
 * Rooms sit under the still marsh, from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, diveHole, flood, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.the_still';
export const STILL_ORIGIN = { x: 0, y: 12 * 32 } as const;

const M = roomMaps({
  // The mash house (teach): bad water across the room, two taps, and the board that says which.
  t1: [
    '##############',
    '######A#######',
    '#####...######',
    '####.....#####',
    '##..........##',
    '##..........##',
    '##f.........##',
    '##..........##',
    '##..........##',
    '##.s......l.##',
    '##..........##',
    '##....p..b..##',
    '###........###',
    '####....u.####',
    '######X#######',
    '##############',
  ],
  // The pipe room: three taps now, and Vat Slimes that a wrong pour catches too.
  t2: [
    '##############',
    '######B#######',
    '#####...######',
    '####......####',
    '##..........##',
    '##f.........##',
    '##..........##',
    '##..........##',
    '##..k....k..##',
    '##..........##',
    '###u......u###',
    '##..........##',
    '##.s..l..q..##',
    '##..........##',
    '##...b..p...##',
    '##..........##',
    '###..k.....###',
    '####......####',
    '######A#######',
    '##############',
  ],
  // The coppers: the hub. The boiler room is shut until the store's pour. A pipe in the floor goes under the wall.
  t3: [
    '######################',
    '##########C###########',
    '##########.###########',
    '##########g###########',
    '########.....#########',
    '#####...........######',
    '####..u.......u..#####',
    '###...............####',
    '###......k........D###',
    '###...............####',
    '####..u.......u..#####',
    '#####....r......######',
    '####.y..........######',
    '######...k.....#######',
    '########....##########',
    '##########B###########',
    '######################',
    '###....###############',
    '###.h..###############',
    '###...z###############',
    '######################',
  ],
  // The spirit store: shelves of jars, and two boards that do not agree.
  t4: [
    '####################',
    '####............####',
    '###..v..v..v..v..###',
    '###..............###',
    '##....k......k....##',
    '#D................##',
    '##................##',
    '###..v..v..v..v..###',
    '###..............###',
    '##..s....l....q...##',
    '##................##',
    '##...b....p....a..##',
    '###......h.......###',
    '####################',
  ],
  // The boiler room: Old Proof between its vats, three taps for it to drink from, and the bench by the door.
  t5: [
    '##########################',
    '########..........########',
    '#####................#####',
    '###....u..........u....###',
    '##......................##',
    '##.s..................l.##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '###....u..........u....###',
    '####........q.........####',
    '#####................#####',
    '######.j.b........e.######',
    '########..h.......########',
    '############C#############',
    '##########################',
  ],
});

const SLIME = 'spawner.smd_vat_slime';
const k = (n: string): string => `fixture.st_${n}`;

const SPECS: readonly RoomSpec[] = [
  {
    id: 't1',
    col: 0,
    row: 0,
    ...M.size('t1'),
    keys: { f: k('run_1'), s: k('salt_1'), l: k('lime_1'), p: k('pour_1'), b: k('board_1') },
  },
  {
    id: 't2',
    col: 1,
    row: 0,
    ...M.size('t2'),
    keys: {
      f: k('run_2'),
      s: k('salt_2'),
      l: k('lime_2'),
      q: k('spirit_2'),
      p: k('pour_2'),
      b: k('board_2'),
      k: SLIME,
    },
  },
  {
    id: 't3',
    col: 1,
    row: 1,
    ...M.size('t3'),
    keys: {
      g: k('boiler_gate'),
      r: 'fixture.rest_point',
      y: k('pipe_a'),
      z: k('pipe_b'),
      h: k('chest_cellar'),
      k: SLIME,
    },
  },
  {
    id: 't4',
    col: 2,
    row: 1,
    ...M.size('t4'),
    keys: {
      v: 'shelf',
      s: k('salt_3'),
      l: k('lime_3'),
      q: k('spirit_3'),
      p: k('pour_3'),
      b: k('board_3'),
      a: k('board_4'),
      h: k('chest_store'),
      k: SLIME,
    },
  },
  {
    id: 't5',
    col: 0,
    row: 1,
    ...M.size('t5'),
    keys: {
      w: 'spawner.st_old_proof',
      s: k('tap_salt'),
      l: k('tap_lime'),
      q: k('tap_spirit'),
      j: k('bench'),
      b: k('board_5'),
      e: k('sleeper'),
      h: k('chest_boss'),
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('t1', 't2', 'A'), kind: 'open' },
  { ...M.join('t2', 't3', 'B'), kind: 'open' },
  { ...M.join('t3', 't4', 'D'), kind: 'open' },
  { ...M.join('t3', 't5', 'C'), kind: 'open' },
];

const tap = (name: string): FixtureDef => lever(name, { sprite: 'prop.still_tap' });
/** A pouring lever and the mix it takes: each tap by its name, open or shut. */
const pours = (n: string, mix: Record<string, boolean>): FixtureDef =>
  lever(`st_pour_${n}`, {
    pour: Object.fromEntries(Object.entries(mix).map(([t, on]) => [k(`${t}_${n}`), on])),
    cloud: { radius: 72 },
  });

const PARTS: FixtureDef[] = [
  // Lime clears green water, and salt spoils it.
  tap('st_salt_1'),
  tap('st_lime_1'),
  pours('1', { salt: false, lime: true }),
  flood('st_run_1', 'st_pour_1', 'low', 10, 2, 'fen'),
  reading('st_board_1', 'board'),
  tap('st_salt_2'),
  tap('st_lime_2'),
  tap('st_spirit_2'),
  pours('2', { salt: true, lime: false, spirit: true }),
  flood('st_run_2', 'st_pour_2', 'low', 10, 2, 'fen'),
  reading('st_board_2', 'board'),
  tap('st_salt_3'),
  tap('st_lime_3'),
  tap('st_spirit_3'),
  pours('3', { salt: false, lime: true, spirit: true }),
  gate('st_boiler_gate', 'st_pour_3'),
  reading('st_board_3', 'board'),
  reading('st_board_4', 'ledger'),
  reading('st_board_5', 'board'),
  diveHole('st_pipe_a', 'st_pipe', 'a'),
  diveHole('st_pipe_b', 'st_pipe', 'b'),
  // Old Proof's three taps, the bench, and the tap the sleeper goes in by.
  tap('st_tap_salt'),
  tap('st_tap_lime'),
  tap('st_tap_spirit'),
  skilled('st_bench', 'alchemy', 50, { sprite: 'prop.still_bench', size: 14 }),
  lever('st_sleeper', { sprite: 'prop.still_tap', latch: true }),
  chest(ID, 'st_chest_store', {
    items: [
      { item: 'item.antidote_5', qty: 2 },
      { item: 'item.sea_glass', qty: 3 },
    ],
    coin: 140,
  }),
  chest(ID, 'st_chest_cellar', { items: [{ item: 'item.pool_cleanser', qty: 3 }], coin: 260 }),
  chest(
    ID,
    'st_chest_boss',
    {
      items: [
        { item: 'item.bog_iron_ingot', qty: 3 },
        { item: 'item.moonwort', qty: 4 },
      ],
      coin: 380,
    },
    { needsFlag: 'cleared:boss.old_proof' },
  ),
];

/** The Still, its mouth the works' front door in the still marsh. */
export function stillAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'st',
    origin: STILL_ORIGIN,
    theme: 'still',
    keys: { u: 'vat' },
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('t1', 'X'),
      kind: 'fixture.st_mouth',
      exitKind: 'fixture.st_exit',
      more: LOOKS.opening,
    },
    def: {
      skills: ['skill.alchemy'],
      entrance: 't1',
      boss: 'boss.old_proof',
      region: 'sunken_mire',
      estMinutes: 35,
    },
    parts: PARTS,
  });
}
