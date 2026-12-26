/**
 * The Hourglass (POW-M9-07 part A, regions/07-glass-desert): two halls joined by a neck. Idea: turn the
 * glass, and the sand runs from one to the other. Holes fill in the hall that has it, and doors come
 * clear in the hall that has not. Twist: in the neck the sand never stops.
 *
 * - The foot (teach): a small glass, and a door buried until it is turned.
 * - The neck: the hub, and the great glass. The falling sand pushes whoever is under it.
 * - The upper hall (west): the way over needs the sand, and what is past it needs it gone. There is a
 *   second hand on the glass in there.
 * - The lower hall (east): the other way about.
 * - The bulb (boss): the Grinder drags the floor toward it. Lead it under a fall. Without a fight: set
 *   the glass on its side (Tinkering 60). The sand stops, and so does it.
 * - The empty half (return secret): once the sand has stopped.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { sand } from './glassParts';
import { chest, gate, lever, reading, skilled, wind } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.hourglass';
export const HOURGLASS_ORIGIN = { x: 9 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The foot (teach).
  s1: [
    '##############',
    '######A#######',
    '######.#######',
    '######b#######',
    '###.......####',
    '##.........###',
    '##...g.....###',
    '##.........###',
    '###....n..####',
    '#####...######',
    '######X#######',
    '##############',
  ],
  // The neck: the fall crosses it from west to east.
  s2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####...k........k...####',
    '##v...................##',
    '##....................##',
    '#B..........g.........C#',
    '##....................##',
    '##.................#####',
    '####....r....n....i.S###',
    '######............######',
    '########........########',
    '###########A############',
    '########################',
  ],
  // The upper hall: the hole down its middle, the second hand past it, and a buried door past that.
  s3: [
    '##################',
    '##################',
    '##...#.....p....##',
    '##...#.....:....##',
    '##...#.....:....##',
    '##.h.#..q..:....##',
    '##v..b.....:....B#',
    '##...#.....:....##',
    '##...#.k...:..k.##',
    '##...#.....:....##',
    '##...#.....:....##',
    '##################',
  ],
  // The lower hall.
  s4: [
    '##################',
    '##################',
    '##....p.........##',
    '##....:.........##',
    '##....:....k....##',
    '##....:.........##',
    '#C....:........v##',
    '##....:.........##',
    '##....:...k.....##',
    '###b##############',
    '##.h.#############',
    '##################',
  ],
  // The bulb: three falls, each with its lever on the wall and its grate in the floor.
  s5: [
    '##########################',
    '#######............#######',
    '####..................####',
    '##.1..................2.##',
    '##......................##',
    '##.....x...........x....##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##.........x............##',
    '##......................##',
    '###....3..........q...####',
    '#####...h....n......######',
    '###########D##############',
    '##########################',
  ],
  // The empty half.
  s6: [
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

const k = (n: string): string => `fixture.hg7_${n}`;
const LION = 'spawner.gdd_antlion';
const GOLEM = 'spawner.gdd_salt_golem';

const SPECS: readonly RoomSpec[] = [
  {
    id: 's1',
    col: 0,
    row: 0,
    ...M.size('s1'),
    keys: { g: k('glass_foot'), b: k('bank_foot'), n: k('board_foot') },
  },
  {
    id: 's2',
    col: 1,
    row: 0,
    ...M.size('s2'),
    keys: {
      g: k('glass'),
      v: k('fall'),
      t: k('bar_a'),
      u: k('bar_b'),
      i: k('still_bar'),
      n: k('board_neck'),
      k: 'spawner.gdd_mirrorfly',
      r: 'fixture.rest_point',
    },
  },
  {
    id: 's3',
    col: 2,
    row: 0,
    ...M.size('s3'),
    keys: {
      p: k('hole_upper'),
      ':': '*',
      b: k('bank_upper'),
      q: k('glass'),
      v: k('lever_a'),
      h: k('chest_upper'),
      k: LION,
    },
  },
  {
    id: 's4',
    col: 0,
    row: 1,
    ...M.size('s4'),
    keys: {
      p: k('hole_lower'),
      ':': '*',
      b: k('bank_lower'),
      v: k('lever_b'),
      h: k('chest_lower'),
      k: GOLEM,
    },
  },
  {
    id: 's5',
    col: 1,
    row: 1,
    ...M.size('s5'),
    keys: {
      '1': k('fall_1'),
      '2': k('fall_2'),
      '3': k('fall_3'),
      x: k('grate'),
      q: k('side'),
      n: k('board_bulb'),
      w: 'spawner.hg7_grinder',
      h: k('chest_boss'),
    },
  },
  {
    id: 's6',
    col: 2,
    row: 1,
    ...M.size('s6'),
    keys: { h: k('chest_empty'), n: k('board_empty') },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('s1', 's2', 'A'), kind: 'open' },
  { ...M.join('s2', 's3', 'B'), kind: 'open' },
  { ...M.join('s2', 's4', 'C'), kind: 'open' },
  { ...M.join('s2', 's5', 'D'), kind: 'open' },
  { ...M.join('s2', 's6', 'S'), kind: 'open' },
];

/** How long a fall runs before its lever can be thrown again. */
const FALL_TICKS = 30 * 12;

const GLASS = { sprite: 'prop.gd_glass', size: 14 } as const;

const PARTS: FixtureDef[] = [
  lever('hg7_glass_foot', { ...GLASS, latch: true }),
  sand('hg7_bank_foot', 'hg7_glass_foot', 'bank', 'off'),
  reading('hg7_board_foot', 'stone'),
  // One glass, seen from two halls: a hand on it in either turns it in both.
  lever('hg7_glass', { ...GLASS, twin: 'hg7_glass' }),
  { ...wind('hg7_fall', { dir: 2, w: 20, h: 2 }), sprite: 'prop.gd_spout' },
  gate('hg7_bar_a', 'hg7_lever_a'),
  gate('hg7_bar_b', 'hg7_lever_b'),
  gate('hg7_still_bar', undefined, { flagGate: 'cleared:boss.grinder' }),
  reading('hg7_board_neck', 'stone'),
  // The upper hall has the sand to begin with, and the lower has it once the glass is turned.
  sand('hg7_hole_upper', 'hg7_glass', 'pit', 'off', 1, 9),
  sand('hg7_bank_upper', 'hg7_glass', 'bank', 'off'),
  lever('hg7_lever_a', { latch: true }),
  sand('hg7_hole_lower', 'hg7_glass', 'pit', 'on', 1, 7),
  sand('hg7_bank_lower', 'hg7_glass', 'bank', 'on'),
  lever('hg7_lever_b', { latch: true }),
  ...['1', '2', '3'].map((n) => lever(`hg7_fall_${n}`, { runs: FALL_TICKS })),
  { kind: k('grate'), type: 'decor', sprite: 'prop.gd_grate', size: 0 },
  skilled('hg7_side', 'tinkering', 60, { ...GLASS, perVisit: true, dungeon: ID }),
  reading('hg7_board_bulb', 'stone'),
  reading('hg7_board_empty', 'mural'),
  chest(ID, 'hg7_chest_upper', { items: [{ item: 'item.star_iron_ore', qty: 6 }], coin: 220 }),
  chest(ID, 'hg7_chest_lower', { items: [{ item: 'item.salt_coal', qty: 6 }], coin: 220 }),
  chest(ID, 'hg7_chest_empty', { items: [{ item: 'item.lapis', qty: 3 }], coin: 460 }),
  chest(
    ID,
    'hg7_chest_boss',
    {
      items: [
        { item: 'item.star_iron_ingot', qty: 3 },
        { item: 'item.essence_stone_great', qty: 2 },
      ],
      coin: 580,
    },
    { needsFlag: 'cleared:boss.grinder' },
  ),
];

/** The Hourglass: its mouth is the door in its foot, out on the salt. */
export function hourglassAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'hg7',
    origin: HOURGLASS_ORIGIN,
    theme: 'hourglass',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('s1', 'X'),
      kind: 'fixture.hg7_mouth',
      exitKind: 'fixture.hg7_exit',
    },
    def: {
      skills: ['skill.tinkering'],
      entrance: 's1',
      boss: 'boss.grinder',
      region: 'glass_desert',
      estMinutes: 30,
    },
    parts: PARTS,
  });
}
