/**
 * The Long Evening (POW-M9-08 part B, regions/08-the-crown): a banquet that has been going on for a very long
 * time. Idea: the same minute over and over, in four parts (soup, dancing, toasts, coats). Learn who is
 * where in each, and be in the right room when a door is open. Twist: change one thing, and the rest of the
 * evening goes differently.
 *
 * - The front steps (teach): a clock, and a door that is held for you while the soup goes in.
 * - The hall: the hub. A footman at each door, and doors that open for one part of the evening only.
 * - The kitchens (west): three doors in a row, and the bell that sends everybody home early.
 * - The dance floor (east): the way through is where a dancer was a moment ago.
 * - The high table (boss): the Chamberlain begins the evening again whenever it's losing. Make it late
 *   three times. Without a fight: cook the last course (Cooking 60) and serve it while it's hot.
 * - The cloakroom (return secret): it opens once somebody has called for the coats.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { clock, evening, guest } from './crownParts';
import { roomMaps } from './draw';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.long_evening';
export const EVENING_ORIGIN = { x: 6 * 32, y: 16 * 32 } as const;

const M = roomMaps({
  // The front steps (teach).
  l1: [
    '##############',
    '######A#######',
    '######.#######',
    '######g#######',
    '####......####',
    '##..........##',
    '##...c......##',
    '##..........##',
    '##.o......o.##',
    '##......n...##',
    '##..........##',
    '####......####',
    '######X#######',
    '##############',
  ],
  // The hall.
  l2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####................####',
    '###...o..........o...###',
    '###.....k............###',
    '#B.xp..............qy.C#',
    '###........c.........###',
    '###...o........k.o.#####',
    '####...r......n...i.S###',
    '######............######',
    '########........########',
    '###########A############',
    '########################',
  ],
  // The kitchens.
  l3: [
    '##################',
    '##################',
    '##....#....#....##',
    '##.o..#....#..o.##',
    '##....#.k..#....##',
    '##....#....#....##',
    '##b...e....f....B#',
    '##....#....#....##',
    '##.v..#..k.#....##',
    '##....#....#..o.##',
    '##.h..#....#n...##',
    '##################',
  ],
  // The dance floor.
  l4: [
    '##################',
    '##################',
    '##...#....#.#w#.##',
    '##...#....#..3..##',
    '##...#....#.....##',
    '##...#....#.....##',
    '#C...1....2....v##',
    '##...#....#.....##',
    '##.n.#....#.....##',
    '##...#.k..#..k..##',
    '##...#....#...h.##',
    '##################',
  ],
  // The high table: three clocks, a range and a place laid.
  l5: [
    '##########################',
    '#######............#######',
    '####..................####',
    '##.1..................2.##',
    '##......................##',
    '##....O............O....##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##....O............O....##',
    '##......................##',
    '###q...3.....n....s..h.###',
    '#####...............######',
    '###########D##############',
    '##########################',
  ],
  // The cloakroom.
  l6: [
    '############',
    '###o.h.o####',
    '##.......###',
    '##o.....o###',
    '#S...n...###',
    '##.......###',
    '####...#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.le_${n}`;
const GUEST = 'spawner.crd_guest';
const FOOTMAN = 'spawner.crd_footman';
export const EVENING_CLOCKS = ['1', '2', '3'].map((n) => k(`late_${n}`));

const SPECS: readonly RoomSpec[] = [
  {
    id: 'l1',
    col: 0,
    row: 0,
    ...M.size('l1'),
    keys: { g: k('door_steps'), c: k('clock'), n: k('board_steps'), o: 'lamp' },
  },
  {
    id: 'l2',
    col: 1,
    row: 0,
    ...M.size('l2'),
    keys: {
      x: k('door_west'),
      y: k('door_east'),
      i: k('door_coats'),
      p: k('usher_west'),
      q: k('usher_east'),
      t: k('bar_a'),
      u: k('bar_b'),
      c: k('clock'),
      n: k('board_hall'),
      r: 'fixture.rest_point',
      k: GUEST,
      o: 'table',
    },
  },
  {
    id: 'l3',
    col: 2,
    row: 0,
    ...M.size('l3'),
    keys: {
      f: k('door_pantry'),
      e: k('door_scullery'),
      b: k('bell'),
      v: k('lever_kitchen'),
      h: k('chest_kitchen'),
      n: k('board_kitchen'),
      o: 'kiln',
      k: FOOTMAN,
    },
  },
  {
    id: 'l4',
    col: 0,
    row: 1,
    ...M.size('l4'),
    keys: {
      '1': k('dancer_1'),
      '2': k('dancer_2'),
      '3': k('dancer_3'),
      v: k('lever_dance'),
      w: k('coats'),
      h: k('chest_dance'),
      n: k('board_dance'),
      k: GUEST,
    },
  },
  {
    id: 'l5',
    col: 1,
    row: 1,
    ...M.size('l5'),
    keys: {
      '1': k('late_1'),
      '2': k('late_2'),
      '3': k('late_3'),
      q: k('range'),
      s: k('serve'),
      n: k('board_table'),
      w: 'spawner.le_chamberlain',
      h: k('chest_boss'),
    },
  },
  {
    id: 'l6',
    col: 2,
    row: 1,
    ...M.size('l6'),
    keys: { h: k('chest_coats'), n: k('board_coats'), o: 'cage' },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('l1', 'l2', 'A'), kind: 'open' },
  { ...M.join('l2', 'l3', 'B'), kind: 'open' },
  { ...M.join('l2', 'l4', 'C'), kind: 'open' },
  { ...M.join('l2', 'l5', 'D'), kind: 'open' },
  { ...M.join('l2', 'l6', 'S'), kind: 'open' },
];

const ALL = [0, 1, 2, 3] as const;
/** Undone when the dungeon is left. */
const COURSE = { perVisit: true, dungeon: ID } as const;

const PARTS: FixtureDef[] = [
  clock('le_clock'),
  evening('le_door_steps', [0], undefined, { lets: [0, -1] }),
  reading('le_board_steps', 'board'),
  // The hall. The east door wants the bell gone first; with it, it opens for the toasts.
  evening('le_door_west', [1], undefined, { lets: [-1, 0] }),
  evening('le_door_east', [], ['le_bell', [2]], { lets: [1, 0] }),
  evening('le_door_coats', [], ['le_coats', [3]], { lets: [1, 0] }),
  guest('le_usher_west', 'footman', [
    [0, 0],
    [1, -1],
    [0, 0],
    [0, 0],
  ]),
  guest('le_usher_east', 'footman', [
    [0, 0],
    [0, 0],
    [-1, 1],
    [0, 0],
  ]),
  gate('le_bar_a', 'le_lever_kitchen'),
  gate('le_bar_b', 'le_lever_dance'),
  reading('le_board_hall', 'board'),
  // The kitchens. Once the bell has gone nobody shuts a door behind them.
  evening('le_door_pantry', [1, 2], ['le_bell', ALL]),
  evening('le_door_scullery', [3], ['le_bell', ALL]),
  lever('le_bell', { latch: true, sprite: 'prop.le_bell' }),
  lever('le_lever_kitchen', { latch: true }),
  reading('le_board_kitchen', 'ledger'),
  chest(ID, 'le_chest_kitchen', { items: [{ item: 'item.sky_pear', qty: 10 }], coin: 300 }),
  // The dance floor. Each dancer leaves the gap they stand in for one part.
  guest('le_dancer_1', 'red', [
    [0, 0],
    [0, 0],
    [0, 0],
    [2, 0],
  ]),
  guest('le_dancer_2', 'blue', [
    [2, 0],
    [0, 0],
    [0, 0],
    [0, 0],
  ]),
  guest('le_dancer_3', 'gold', [
    [0, 0],
    [2, 2],
    [0, 0],
    [0, 0],
  ]),
  lever('le_lever_dance', { latch: true }),
  lever('le_coats', { latch: true, sprite: 'prop.le_bell' }),
  reading('le_board_dance', 'board'),
  chest(ID, 'le_chest_dance', { items: [{ item: 'item.cloudflax', qty: 10 }], coin: 300 }),
  // The high table.
  ...['1', '2', '3'].map((n) =>
    lever(`le_late_${n}`, { sprite: 'prop.le_late', runs: 45, ...COURSE }),
  ),
  skilled('le_range', 'cooking', 60, {
    sprite: 'prop.le_range',
    runs: 30 * 14,
    latch: false,
    ...COURSE,
  }),
  lever('le_serve', { sprite: 'prop.le_serve', latch: true, race: k('range'), ...COURSE }),
  reading('le_board_table', 'board'),
  reading('le_board_coats', 'ledger'),
  chest(ID, 'le_chest_coats', { items: [{ item: 'item.star_sapphire', qty: 2 }], coin: 640 }),
  chest(
    ID,
    'le_chest_boss',
    {
      items: [
        { item: 'item.skysteel_ingot', qty: 3 },
        { item: 'item.essence_tide_pure', qty: 2 },
      ],
      coin: 760,
    },
    { needsFlag: 'cleared:boss.chamberlain' },
  ),
];

/** The Long Evening: its mouth is the front door of the house on the terraces. */
export function longEveningAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'le',
    origin: EVENING_ORIGIN,
    theme: 'evening',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('l1', 'X'),
      kind: 'fixture.le_mouth',
      exitKind: 'fixture.le_exit',
    },
    def: {
      skills: ['skill.cooking'],
      entrance: 'l1',
      boss: 'boss.chamberlain',
      region: 'crown',
      estMinutes: 38,
    },
    parts: PARTS,
  });
}
