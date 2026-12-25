/**
 * The House of Rules (POW-M9-07 part A, regions/07-glass-desert): a hall in the buried city. Idea: a sign
 * hangs by every door, and the room does as it says. Twist: a sign can be taken down and hung somewhere
 * else. You carry one at a time.
 *
 * - The porch (teach): "Nothing falls here", on the wrong side of a hole in the floor.
 * - The long hall: the hub. The way on wants two signs, and both are in use.
 * - The registry (west), past somebody large: the sign that lets you be heard, over another hole.
 * - The hall of hearing (east): "Quiet, please" keeps the clerks at their desks. To be heard, it has to
 *   come down.
 * - The writing room (boss): the Recorder writes a new rule for you in the middle of the fight. Take its
 *   board down. Without a fight: its five books, back in the order they were written, for whoever can
 *   read which that is (Deciphering 60).
 * - The room with no sign (return secret): in the long hall, for whoever hangs the right one by a wall.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { ear, hook, idol, pit, signGate } from './glassParts';
import { bell, chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.house_of_rules';
export const HOUSE_OF_RULES_ORIGIN = { x: 6 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The porch (teach). The hook by the hole is reached from either side of it.
  h1: [
    '##############',
    '######A#######',
    '####......####',
    '##..........##',
    '##..........##',
    '##bp::::::::##',
    '##..........##',
    '##..........##',
    '##..a...n...##',
    '####......####',
    '#####....#####',
    '######X#######',
    '##############',
  ],
  // The long hall.
  h2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########v############',
    '###########u############',
    '###########t############',
    '######...x...y....######',
    '####................####',
    '###...k..........k...###',
    '###w.................###',
    '#B.i..................C#',
    '###..................###',
    '###.....O......O...f####',
    '####..r.......n...j.S###',
    '######............######',
    '###########A############',
    '########################',
  ],
  // The registry.
  h3: [
    '##################',
    '####.........q####',
    '##.s...........o##',
    '##.............o##',
    '##....k.........##',
    '##hp::::::::::::##',
    '##..............##',
    '##..............##',
    '##...k.....k....B#',
    '##..............##',
    '##o............o##',
    '####..........####',
    '##################',
  ],
  // The hall of hearing.
  h4: [
    '##################',
    '####..........####',
    '##.o..o..o..o...##',
    '##..............##',
    '##..k....k......##',
    '##..............##',
    '#C......z.......##',
    '##..............##',
    '##.o..o..o..o...##',
    '##....k.......e.##',
    '##..............##',
    '####....n.....####',
    '##################',
  ],
  // The writing room: three boards, five books, and the index.
  h5: [
    '##########################',
    '#########1.2.3.4.5########',
    '####..................####',
    '##......................##',
    '##......................##',
    '##a....................b##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##..........c...........##',
    '###..i...............h.###',
    '#####....n..........######',
    '###########D##############',
    '##########################',
  ],
  // The room with no sign.
  h6: [
    '############',
    '####...#####',
    '###o.h.o####',
    '##.......###',
    '#S...n...###',
    '##.......###',
    '###o...o####',
    '############',
  ],
});

const k = (n: string): string => `fixture.hr_${n}`;
const BLOT = 'spawner.gdd_ink_blot';
const CLERK = 'spawner.gdd_dust_clerk';
export const RECORDER_BOARDS = ['a', 'b', 'c'].map((n) => k(`decree_${n}`));

const SPECS: readonly RoomSpec[] = [
  {
    id: 'h1',
    col: 0,
    row: 0,
    ...M.size('h1'),
    keys: {
      a: k('hook_door'),
      b: k('hook_hole'),
      p: k('hole_porch'),
      ':': '*',
      n: k('board_porch'),
    },
  },
  {
    id: 'h2',
    col: 1,
    row: 0,
    ...M.size('h2'),
    keys: {
      t: k('idol_north'),
      u: k('hole_north'),
      v: k('bar'),
      x: k('hook_idol'),
      y: k('hook_north'),
      w: k('hook_west'),
      i: k('idol_west'),
      f: k('hook_blank'),
      j: k('blank'),
      n: k('board_hall'),
      k: BLOT,
      r: 'fixture.rest_point',
    },
  },
  {
    id: 'h3',
    col: 2,
    row: 0,
    ...M.size('h3'),
    keys: {
      s: k('hook_far'),
      h: k('hook_registry'),
      p: k('hole_registry'),
      ':': '*',
      q: k('chest_registry'),
      o: 'shelf',
      k: BLOT,
    },
  },
  {
    id: 'h4',
    col: 0,
    row: 1,
    ...M.size('h4'),
    keys: { z: k('hook_hearing'), e: k('ear'), n: k('board_hearing'), o: 'desk', k: CLERK },
  },
  {
    id: 'h5',
    col: 1,
    row: 1,
    ...M.size('h5'),
    keys: {
      a: k('decree_a'),
      b: k('decree_b'),
      c: k('decree_c'),
      '1': k('book_1'),
      '2': k('book_2'),
      '3': k('book_3'),
      '4': k('book_4'),
      '5': k('book_5'),
      i: k('index'),
      n: k('board_books'),
      w: 'spawner.hr_recorder',
      h: k('chest_boss'),
    },
  },
  {
    id: 'h6',
    col: 2,
    row: 1,
    ...M.size('h6'),
    keys: { h: k('chest_blank'), n: k('board_blank'), o: 'bookcase' },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('h1', 'h2', 'A'), kind: 'open' },
  { ...M.join('h2', 'h3', 'B'), kind: 'open' },
  { ...M.join('h2', 'h4', 'C'), kind: 'open' },
  { ...M.join('h2', 'h5', 'D'), kind: 'open' },
  { ...M.join('h2', 'h6', 'S'), kind: 'open' },
];

/** The order the books were written in, by where each stands on the shelf from the left. */
export const BOOK_ORDER = [4, 1, 5, 2, 3] as const;

const PARTS: FixtureDef[] = [
  hook('hr_hook_door', 'fall'),
  hook('hr_hook_hole'),
  pit('hr_hole_porch', 'hr_hook_hole', 9, 1),
  reading('hr_board_porch', 'board'),
  hook('hr_hook_west', 'small'),
  idol('hr_idol_west', 'hr_hook_west'),
  hook('hr_hook_idol'),
  idol('hr_idol_north', 'hr_hook_idol'),
  hook('hr_hook_north'),
  pit('hr_hole_north', 'hr_hook_north', 1, 1),
  gate('hr_bar', 'hr_ear'),
  hook('hr_hook_blank'),
  signGate('hr_blank', 'hr_hook_blank', 'quiet'),
  reading('hr_board_hall', 'board'),
  hook('hr_hook_registry'),
  hook('hr_hook_far', 'speak'),
  pit('hr_hole_registry', 'hr_hook_registry', 13, 1),
  hook('hr_hook_hearing', 'quiet'),
  ear('hr_ear', 'hr_hook_hearing'),
  reading('hr_board_hearing', 'board'),
  ...['a', 'b', 'c'].map((n) =>
    lever(`hr_decree_${n}`, { sprite: 'prop.hr_decree', perVisit: true, dungeon: ID }),
  ),
  ...BOOK_ORDER.map((n, i) =>
    bell(`hr_book_${n}`, 'hr_books', i + 1, {
      sprite: `prop.hr_book_${n}`,
      perVisit: true,
      dungeon: ID,
    }),
  ),
  skilled('hr_index', 'deciphering', 60, { sprite: 'prop.hr_index', perVisit: true, dungeon: ID }),
  reading('hr_board_books', 'ledger'),
  reading('hr_board_blank', 'ledger'),
  chest(ID, 'hr_chest_registry', { items: [{ item: 'item.dune_silk', qty: 6 }], coin: 230 }),
  chest(ID, 'hr_chest_blank', { items: [{ item: 'item.lapis', qty: 3 }], coin: 460 }),
  chest(
    ID,
    'hr_chest_boss',
    {
      items: [
        { item: 'item.sunweave', qty: 3 },
        { item: 'item.essence_tide_great', qty: 2 },
      ],
      coin: 580,
    },
    { needsFlag: 'cleared:boss.recorder' },
  ),
];

/** The House of Rules: its mouth is the hall's door. */
export function houseOfRulesAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'hr',
    origin: HOUSE_OF_RULES_ORIGIN,
    theme: 'rules',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('h1', 'X'),
      kind: 'fixture.hr_mouth',
      exitKind: 'fixture.hr_exit',
    },
    def: {
      skills: ['skill.deciphering'],
      entrance: 'h1',
      boss: 'boss.recorder',
      region: 'glass_desert',
      estMinutes: 33,
    },
    parts: PARTS,
  });
}
