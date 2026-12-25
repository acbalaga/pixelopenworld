/**
 * The Mirror Stair (POW-M9-07 part A, regions/07-glass-desert): the way up into the Crown. Idea: a wall of
 * glass, and another you behind it, stopped by what stands on its own side. Twist: in some of the rooms
 * it goes down as you go up.
 *
 * - The first landing (teach): a plate on the far side of the glass.
 * - The long gallery: a maze that is two mazes, one on each side.
 * - The turn of the stair: the hub.
 * - The upside down room (east): the other you goes down when you go up. A lever at the end of it.
 * - The practice floor (west): four plates to be walked in order, all on the far side.
 * - The noon room (boss): the Noon Lion. Five of it, and one has a shadow. Then it lies down in the
 *   light and mends, until the lenses over it are cracked. Then it is only in the glass. Without a
 *   fight: mend the three sails over its floor (Tailoring 50), set the winches by their old marks
 *   (Deciphering 60) and haul them up. It lies down in the shade and lets you by.
 * - The last flight: on up to the Crown, and a door that opens back on the first landing.
 * - The room behind the glass (return secret).
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { note, pane, PANE_KEY } from './glassParts';
import { chest, gate, lever, plate, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.mirror_stair';
export const MIRROR_STAIR_ORIGIN = { x: 3 * 32, y: 14 * 32 } as const;

const M = roomMaps({
  // The first landing (teach): walk the other you onto the plate.
  m1: pane(
    [
      '########',
      '###A####',
      '###.####',
      '###g####',
      '#.......',
      '#Z......',
      '#.......',
      '#.......',
      '#....n..',
      '#.......',
      '###X####',
      '########',
    ],
    [
      '########',
      '###.####',
      '###.####',
      '###.####',
      '#.......',
      '#.#####.',
      '#.......',
      '#..##.p.',
      '#.......',
      '#.......',
      '###.####',
      '########',
    ],
  ),
  // The long gallery: a wall on this side or a hole on that one.
  m2: pane(
    [
      '##########',
      '####B#####',
      '####.#####',
      '#.........',
      '#.........',
      '#..###....',
      '#..#......',
      '#..#..###.',
      '#.....#...',
      '#.........',
      '#.........',
      '####.#####',
      '####A#####',
      '##########',
    ],
    [
      '##########',
      '####.#####',
      '####.#####',
      '#......_..',
      '#_.____.__',
      '#.........',
      '#.____.__.',
      '#........_',
      '#_.___..._',
      '#.........',
      '#......_..',
      '####.#####',
      '####.#####',
      '##########',
    ],
  ),
  // The turn of the stair.
  m3: [
    '########################',
    '###########N############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####................####',
    '###..o............o..###',
    '###..................###',
    '#D....................C#',
    '###..................###',
    '###..o............o.####',
    '####....r....n.....iS###',
    '######............######',
    '########........########',
    '###########B############',
    '########################',
  ],
  // The upside down room: the far side is drawn the right way up, and walked the wrong way.
  m4: pane(
    [
      '###########',
      '#........v#',
      '#..........',
      '#..#####...',
      '#......#...',
      '####...#...',
      '#......#...',
      '#C.....#...',
      '#......#...',
      '#..#####...',
      '#..........',
      '#...####...',
      '#......#...',
      '#.......h..',
      '###########',
    ],
    [
      '###########',
      '#..........',
      '#..........',
      '#..____....',
      '#..........',
      '#....___...',
      '#..........',
      '#......#...',
      '#..._......',
      '#...__.....',
      '#.....__...',
      '#..........',
      '#..##......',
      '#.....__...',
      '###########',
    ],
  ),
  // The practice floor. You come in on the right of the glass, and the tune is on the left.
  m5: pane(
    [
      '###########',
      '#..........',
      '#.1..#..3..',
      '#....#.....',
      '#....#.....',
      '#..........',
      '#..........',
      '#..........',
      '#....#.....',
      '#.4..#..2..',
      '#..........',
      '###########',
    ],
    [
      '###########',
      '#..........',
      '#..........',
      '#..........',
      '#..........',
      '#..........',
      '#D.........',
      '#..........',
      '#....n.....',
      '#..........',
      '#..........',
      '###########',
    ],
  ),
  // The noon room: the glass at its back is as wide as the floor. What is beyond it is only looked at.
  m6: [
    '##########################',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##======================##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '#N..........w............#',
    '##......................##',
    '##......................##',
    '##......................##',
    '##..........j...........##',
    '##......................##',
    '##..1......2......3.....##',
    '##s.....m....n.....h...xP#',
    '##########################',
  ],
  // The last flight.
  m7: [
    '##############',
    '######......##',
    '#####...n...##',
    '####........##',
    '###.........##',
    '##..o.......##',
    '#P.........y##',
    '##..o.....#Z##',
    '##.........###',
    '####.....#####',
    '##############',
  ],
  // The room behind the glass.
  m8: [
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

const k = (n: string): string => `fixture.ms_${n}`;
const SENTRY = 'spawner.gdd_glass_sentry';
export const LION_LENSES = ['1', '2', '3'].map((n) => k(`crack_${n}`));

const SPECS: readonly RoomSpec[] = [
  {
    id: 'm1',
    col: 0,
    row: 0,
    ...M.size('m1'),
    keys: { ...PANE_KEY, p: k('plate_first'), g: k('gate_first'), n: k('board_first') },
    extra: { mirror: { col: 8 } },
  },
  {
    id: 'm2',
    col: 1,
    row: 0,
    ...M.size('m2'),
    keys: PANE_KEY,
    extra: { mirror: { col: 10 } },
  },
  {
    id: 'm3',
    col: 2,
    row: 0,
    ...M.size('m3'),
    keys: {
      t: k('bar_a'),
      u: k('bar_b'),
      i: k('shade_bar'),
      n: k('board_turn'),
      r: 'fixture.rest_point',
      o: SENTRY,
    },
  },
  {
    id: 'm4',
    col: 3,
    row: 0,
    ...M.size('m4'),
    keys: { ...PANE_KEY, v: k('lever'), h: k('chest_down') },
    extra: { mirror: { col: 11, flip: true } },
  },
  {
    id: 'm5',
    col: 4,
    row: 0,
    ...M.size('m5'),
    keys: {
      ...PANE_KEY,
      n: k('board_floor'),
      '1': k('step_1'),
      '2': k('step_2'),
      '3': k('step_3'),
      '4': k('step_4'),
    },
    extra: { mirror: { col: 11 } },
  },
  {
    id: 'm6',
    col: 5,
    row: 0,
    ...M.size('m6'),
    keys: {
      '=': '=tile.mirror_pane',
      '1': k('crack_1'),
      '2': k('crack_2'),
      '3': k('crack_3'),
      s: k('sails'),
      m: k('marks'),
      j: k('winch'),
      n: k('board_noon'),
      x: k('crown_bar'),
      w: 'spawner.ms_noon_lion',
      h: k('chest_boss'),
    },
    extra: { mirror: { row: 6, view: true } },
  },
  {
    id: 'm7',
    col: 6,
    row: 0,
    ...M.size('m7'),
    keys: { n: k('board_crown'), y: k('short_bar'), o: 'lamp' },
  },
  {
    id: 'm8',
    col: 7,
    row: 0,
    ...M.size('m8'),
    keys: { h: k('chest_behind'), n: k('board_behind') },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('m1', 'm2', 'A'), kind: 'open' },
  { ...M.join('m2', 'm3', 'B'), kind: 'open' },
  { ...M.join('m3', 'm4', 'C'), kind: 'open' },
  { ...M.join('m3', 'm5', 'D'), kind: 'open' },
  { ...M.join('m3', 'm6', 'N'), kind: 'open' },
  { ...M.join('m6', 'm7', 'P'), kind: 'open' },
  { ...M.join('m3', 'm8', 'S'), kind: 'open' },
  { ...M.join('m7', 'm1', 'Z'), kind: 'open' },
];

/** What the sails need done is undone when the dungeon is left. */
const SAIL = { perVisit: true, dungeon: ID } as const;

const PARTS: FixtureDef[] = [
  plate('ms_plate_first', ['avatar']),
  gate('ms_gate_first', 'ms_plate_first'),
  reading('ms_board_first', 'stone'),
  gate('ms_bar_a', 'ms_lever'),
  gate('ms_bar_b', undefined, { allOn: ['1', '2', '3', '4'].map((n) => k(`step_${n}`)) }),
  gate('ms_shade_bar', undefined, { flagGate: 'cleared:boss.noon_lion' }),
  reading('ms_board_turn', 'stone'),
  lever('ms_lever', { latch: true }),
  chest(ID, 'ms_chest_down', { items: [{ item: 'item.sunstone', qty: 2 }], coin: 240 }),
  ...[1, 2, 3, 4].map((n) => note(`ms_step_${n}`, 'ms_floor', n, { sprite: `prop.gd_note_${n}` })),
  reading('ms_board_floor', 'mural'),
  // The noon room.
  ...['1', '2', '3'].map((n) =>
    lever(`ms_crack_${n}`, { sprite: 'prop.ms_lens', perVisit: true, dungeon: ID }),
  ),
  skilled('ms_sails', 'tailoring', 50, { sprite: 'prop.ms_sails', ...SAIL }),
  skilled('ms_marks', 'deciphering', 60, {
    sprite: 'prop.ms_marks',
    race: k('sails'),
    ...SAIL,
  }),
  lever('ms_winch', { sprite: 'prop.ms_winch', latch: true, race: k('marks'), ...SAIL }),
  gate('ms_crown_bar', undefined, { flagGate: 'cleared:boss.noon_lion' }),
  reading('ms_board_noon', 'mural'),
  reading('ms_board_crown', 'stone'),
  gate('ms_short_bar', undefined, { flagGate: 'cleared:boss.noon_lion' }),
  reading('ms_board_behind', 'mural'),
  chest(ID, 'ms_chest_behind', { items: [{ item: 'item.lapis', qty: 4 }], coin: 520 }),
  chest(
    ID,
    'ms_chest_boss',
    {
      items: [
        { item: 'item.star_iron_ingot', qty: 4 },
        { item: 'item.sunstone', qty: 3 },
        { item: 'item.essence_ember_great', qty: 3 },
      ],
      coin: 760,
    },
    { needsFlag: 'cleared:boss.noon_lion' },
  ),
];

/** The Mirror Stair: its mouth is the gate at the foot of the stair, on the glass. */
export function mirrorStairAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'ms',
    origin: MIRROR_STAIR_ORIGIN,
    theme: 'mirrorstair',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('m1', 'X'),
      kind: 'fixture.ms_mouth',
      exitKind: 'fixture.ms_exit',
    },
    def: {
      skills: ['skill.deciphering', 'skill.tailoring'],
      entrance: 'm1',
      boss: 'boss.noon_lion',
      region: 'glass_desert',
      estMinutes: 36,
    },
    parts: PARTS,
  });
}
