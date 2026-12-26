/**
 * The Empty Garrison (POW-M9-08 part B, regions/08-the-crown): a barracks where the soldiers are statues.
 * Idea: three of them take your orders: stand easy, forward, hold. Twist: they do exactly what you said, in
 * every room at once, and the last order still counts when you've forgotten it.
 *
 * - The gatehouse (teach): one soldier, one board, one plate.
 * - The drill hall: the hub. A door for one of them to hold open, and a door for another.
 * - The guardroom (west): two doors at once, with a third soldier standing in the way of them.
 * - The long drill (east): three doors, three soldiers, and only two of the boards.
 * - The parade ground (boss): the Drillmaster gives your soldiers orders of its own, and they shield it.
 *   Call them back. Without a fight: the roll (Leadership 60), then the full parade, in its order.
 * - The honor guard (return secret): all three of them where the picture has them.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { live, orders, post, soldier, SQUAD } from './crownParts';
import { roomMaps } from './draw';
import { bell, chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.empty_garrison';
export const GARRISON_ORIGIN = { x: 3 * 32, y: 16 * 32 } as const;

const M = roomMaps({
  // The gatehouse (teach).
  e1: [
    '##############',
    '######A#######',
    '######.#######',
    '######g#######',
    '####......####',
    '##..p.......##',
    '##..........##',
    '##..........##',
    '##..1.....a.##',
    '##..........##',
    '##......n...##',
    '####......####',
    '######X#######',
    '##############',
  ],
  // The drill hall.
  e2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####..a.....c....b..####',
    '###....1.p...q..2....###',
    '###.........3........###',
    '#B.x................y.C#',
    '###......k........k..###',
    '###....w........e..#####',
    '####...r...n..z...i.S###',
    '######............######',
    '########........########',
    '###########A############',
    '########################',
  ],
  // The guardroom.
  e3: [
    '##################',
    '##################',
    '##...#.....#.p..##',
    '##...#.....#....##',
    '##...#.....#a..1##',
    '##...#.....#....##',
    '##v..d3....g....B#',
    '##...#.....#....##',
    '##...#.....#b..2##',
    '##...#..c..#....##',
    '##.h.#..k..#.q.r##',
    '##################',
    '##################',
  ],
  // The long drill.
  e4: [
    '##################',
    '##################',
    '##.1..2..3......##',
    '##..............##',
    '##..p...q...s...##',
    '##a..........c..##',
    '#C.....n........##',
    '####g#############',
    '####....d....e.v##',
    '####.k..#..k.#.h##',
    '##################',
  ],
  // The parade ground.
  e5: [
    '##########################',
    '#########1.2.3.4##########',
    '####..................####',
    '##......................##',
    '##......................##',
    '##......................##',
    '##a.x................y.b##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##...........z..........##',
    '###..i.......c.......h.###',
    '#####....n..........######',
    '###########D##############',
    '##########################',
  ],
  // The honor guard.
  e6: [
    '############',
    '###o.h.o####',
    '##.......###',
    '##.......###',
    '#S...n...###',
    '##.......###',
    '###o...o####',
    '############',
  ],
});

const k = (n: string): string => `fixture.eg_${n}`;
const BOARDS = { first: k('board_first'), second: k('board_second'), third: k('board_third') };
const FOOTMAN = 'spawner.crd_footman';
/** The boards of the parade ground: a hand on one calls that soldier back. */
export const PARADE_BOARDS = SQUAD.map((s) => k(`parade_${s}`));
/** The calls of the full parade, by where each hangs on the wall from the left. */
export const PARADE_ORDER = [3, 1, 4, 2] as const;

const SPECS: readonly RoomSpec[] = [
  {
    id: 'e1',
    col: 0,
    row: 0,
    ...M.size('e1'),
    keys: {
      a: BOARDS.first,
      '1': k('gate_first'),
      p: k('plate_gate'),
      g: k('door_gate'),
      n: k('board_gate'),
    },
  },
  {
    id: 'e2',
    col: 1,
    row: 0,
    ...M.size('e2'),
    keys: {
      k: FOOTMAN,
      a: BOARDS.first,
      b: BOARDS.second,
      c: BOARDS.third,
      '1': k('hall_first'),
      '2': k('hall_second'),
      '3': k('hall_third'),
      w: k('plate_west'),
      e: k('plate_east'),
      p: k('plate_guard_1'),
      q: k('plate_guard_2'),
      z: k('plate_guard_3'),
      x: k('door_west'),
      y: k('door_east'),
      i: k('door_guard'),
      t: k('bar_a'),
      u: k('bar_b'),
      n: k('board_hall'),
      r: 'fixture.rest_point',
    },
  },
  {
    id: 'e3',
    col: 2,
    row: 0,
    ...M.size('e3'),
    keys: {
      a: BOARDS.first,
      b: BOARDS.second,
      c: BOARDS.third,
      '1': k('guard_first'),
      '2': k('guard_second'),
      '3': k('guard_third'),
      p: k('plate_a'),
      q: k('plate_b'),
      r: k('plate_c'),
      g: k('door_a'),
      d: k('door_b'),
      v: k('lever_guard'),
      h: k('chest_guard'),
      k: FOOTMAN,
    },
  },
  {
    id: 'e4',
    col: 0,
    row: 1,
    ...M.size('e4'),
    keys: {
      a: BOARDS.first,
      c: BOARDS.third,
      '1': k('drill_first'),
      '2': k('drill_second'),
      '3': k('drill_third'),
      p: k('plate_1'),
      q: k('plate_2'),
      s: k('plate_3'),
      g: k('door_1'),
      d: k('door_2'),
      e: k('door_3'),
      v: k('lever_drill'),
      h: k('chest_drill'),
      n: k('board_drill'),
      k: FOOTMAN,
    },
  },
  {
    id: 'e5',
    col: 1,
    row: 1,
    ...M.size('e5'),
    keys: {
      a: PARADE_BOARDS[0] as string,
      b: PARADE_BOARDS[1] as string,
      c: PARADE_BOARDS[2] as string,
      x: k('ground_first'),
      y: k('ground_second'),
      z: k('ground_third'),
      '1': k('call_1'),
      '2': k('call_2'),
      '3': k('call_3'),
      '4': k('call_4'),
      i: k('roll'),
      n: k('board_ground'),
      w: 'spawner.eg_drillmaster',
      h: k('chest_boss'),
    },
  },
  {
    id: 'e6',
    col: 2,
    row: 1,
    ...M.size('e6'),
    keys: { h: k('chest_honor'), n: k('board_honor'), o: 'statue' },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('e1', 'e2', 'A'), kind: 'open' },
  { ...M.join('e2', 'e3', 'B'), kind: 'open' },
  { ...M.join('e2', 'e4', 'C'), kind: 'open' },
  { ...M.join('e2', 'e5', 'D'), kind: 'open' },
  { ...M.join('e2', 'e6', 'S'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  ...SQUAD.map(orders),
  // The gatehouse: forward is the plate.
  soldier('eg_gate_first', 'eg_board_first', 'first', [
    [0, 0],
    [0, -3],
    [4, -3],
  ]),
  post('eg_plate_gate'),
  live('eg_door_gate', ['eg_plate_gate'], { lets: [0, -1] }),
  reading('eg_board_gate', 'board'),
  // The drill hall. First holds the west door, second goes forward for the east one.
  soldier('eg_hall_first', 'eg_board_first', 'first', [
    [0, 0],
    [2, 0],
    [0, 4],
  ]),
  soldier('eg_hall_second', 'eg_board_second', 'second', [
    [0, 0],
    [0, 4],
    [-3, 0],
  ]),
  soldier('eg_hall_third', 'eg_board_third', 'third', [
    [0, 0],
    [0, 2],
    [2, 4],
  ]),
  post('eg_plate_west'),
  post('eg_plate_east'),
  live('eg_door_west', ['eg_plate_west'], { lets: [-1, 0] }),
  live('eg_door_east', ['eg_plate_east'], { lets: [1, 0] }),
  ...[1, 2, 3].map((n) => post(`eg_plate_guard_${n}`)),
  live(
    'eg_door_guard',
    [1, 2, 3].map((n) => `eg_plate_guard_${n}`),
    { lets: [1, 0] },
  ),
  gate('eg_bar_a', 'eg_lever_guard'),
  gate('eg_bar_b', 'eg_lever_drill'),
  reading('eg_board_hall', 'mural'),
  // The guardroom.
  soldier('eg_guard_first', 'eg_board_first', 'first', [
    [0, 0],
    [-2, -2],
    [-2, 6],
  ]),
  soldier('eg_guard_second', 'eg_board_second', 'second', [
    [0, 0],
    [0, 2],
    [-2, -6],
  ]),
  soldier('eg_guard_third', 'eg_board_third', 'third', [
    [0, 0],
    [3, -3],
    [4, 0],
  ]),
  post('eg_plate_a'),
  post('eg_plate_b'),
  post('eg_plate_c'),
  live('eg_door_a', ['eg_plate_a']),
  live('eg_door_b', ['eg_plate_b']),
  lever('eg_lever_guard', { latch: true }),
  chest(ID, 'eg_chest_guard', { items: [{ item: 'item.stormhide', qty: 8 }], coin: 300 }),
  // The long drill: there is no board for the second here.
  soldier('eg_drill_first', 'eg_board_first', 'first', [
    [0, 0],
    [1, 2],
    [9, 2],
  ]),
  soldier('eg_drill_second', 'eg_board_second', 'second', [
    [0, 0],
    [2, 2],
    [-2, 2],
  ]),
  soldier('eg_drill_third', 'eg_board_third', 'third', [
    [0, 0],
    [3, 2],
    [-1, 2],
  ]),
  ...[1, 2, 3].map((n) => post(`eg_plate_${n}`)),
  ...[1, 2, 3].map((n) => live(`eg_door_${n}`, [`eg_plate_${n}`])),
  lever('eg_lever_drill', { latch: true }),
  reading('eg_board_drill', 'board'),
  chest(ID, 'eg_chest_drill', { items: [{ item: 'item.skystone_ore', qty: 6 }], coin: 300 }),
  // The parade ground.
  ...SQUAD.map((s) =>
    lever(`eg_parade_${s}`, {
      sprite: `prop.eg_board_${s}`,
      dial: ['ours', 'its'],
      callsBack: true,
      perVisit: true,
      dungeon: ID,
    }),
  ),
  soldier(
    'eg_ground_first',
    'eg_parade_first',
    'first',
    [
      [0, 0],
      [6, 2],
    ],
    8,
  ),
  soldier(
    'eg_ground_second',
    'eg_parade_second',
    'second',
    [
      [0, 0],
      [-5, 2],
    ],
    8,
  ),
  soldier(
    'eg_ground_third',
    'eg_parade_third',
    'third',
    [
      [0, 0],
      [0, -2],
    ],
    8,
  ),
  skilled('eg_roll', 'leadership', 60, { sprite: 'prop.eg_roll', perVisit: true, dungeon: ID }),
  ...PARADE_ORDER.map((order, i) =>
    bell(`eg_call_${i + 1}`, 'eg_parade', order, {
      sprite: `prop.eg_call_${i + 1}`,
      perVisit: true,
      dungeon: ID,
    }),
  ),
  reading('eg_board_ground', 'mural'),
  reading('eg_board_honor', 'ledger'),
  chest(ID, 'eg_chest_honor', { items: [{ item: 'item.star_sapphire', qty: 2 }], coin: 640 }),
  chest(
    ID,
    'eg_chest_boss',
    {
      items: [
        { item: 'item.skysteel_ingot', qty: 3 },
        { item: 'item.essence_ember_pure', qty: 2 },
      ],
      coin: 760,
    },
    { needsFlag: 'cleared:boss.drillmaster' },
  ),
];

/** The Empty Garrison: its mouth is the barracks door in the outer courts. */
export function emptyGarrisonAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'eg',
    origin: GARRISON_ORIGIN,
    theme: 'garrison',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('e1', 'X'),
      kind: 'fixture.eg_mouth',
      exitKind: 'fixture.eg_exit',
    },
    def: {
      skills: ['skill.leadership'],
      entrance: 'e1',
      boss: 'boss.drillmaster',
      region: 'crown',
      estMinutes: 38,
    },
    parts: PARTS,
  });
}
