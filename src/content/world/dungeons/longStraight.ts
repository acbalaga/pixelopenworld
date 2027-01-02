/**
 * The Long Straight (POW-M9-09, regions/09-the-undercroft): the ninth depth, tier 8, one plain corridor, and
 * then the same one again. Idea: spot the difference. Every door along it is the same but one, and the one
 * with something changed about it is the way on. Any other, and it all begins again.
 *
 * - The first stretch (teach): three doors, once.
 * - The Long Straight: five doors, five times in a row.
 * - The lodge: Same Again. One is no trouble.
 * - The end of it: a wall. There is a stair, for whoever isn't looking.
 * - The foot of the shaft.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { chest, gate, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  againDoor,
  fill,
  hangingLamp,
  left,
  liftDoor,
  liftParts,
  stairDown,
  strongbox,
  tucked,
} from './undercroftParts';
import { WEIGHING_STAIR } from './weighingRooms';

const ID = 'dungeon.uc_straight';
export const STRAIGHT_ORIGIN = { x: 9 * 32, y: 6 * 32 } as const;

const M = roomMaps({
  // The first stretch (teach).
  c1: fill([
    '########################',
    '########################',
    '####.1.....2.....3...###',
    '#X..................g.A#',
    '####.....l...........###',
    '####..n..............###',
    '########################',
  ]),
  // The Long Straight.
  c2: fill([
    '##############################',
    '##############################',
    '####.1....2....3....4....5.###',
    '#A........................g.B#',
    '####...........l...........###',
    '####..n....................###',
    '###############C##############',
    '##############################',
  ]),
  // The lodge.
  c3: fill([
    '######################',
    '##########C###########',
    '##########.###########',
    '####..............####',
    '###..k....##....k..###',
    '###.......##.......###',
    '###....l...........###',
    '###.......##.......###',
    '###..k....##....k..###',
    '####......m.......####',
    '######################',
  ]),
  // The end of it.
  c4: fill([
    '##################',
    '########D#########',
    '########.#########',
    '########g#########',
    '#####.......######',
    '####.........#####',
    '#B.....l......####',
    '####.........#####',
    '#####...n...######',
    '##################',
  ]),
  // The foot of the shaft.
  c5: fill([
    '######################',
    '########Y#############',
    '########.#############',
    '########g#############',
    '####..v....###########',
    '#D...........w...#####',
    '####....l.......p..###',
    '#####......Z......####',
    '######..........######',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc9_${n}`;
const room = (id: string, col: number, row: number, keys: RoomKeys): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'c1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  extra: { dark: true },
});

const doors = (id: 'c1' | 'c2', n: number): RoomKeys =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [String(i + 1), k(`${id}_door_${i + 1}`)]),
  );

const SPECS: readonly RoomSpec[] = [
  room('c1', 0, 0, { ...doors('c1', 3), g: k('gate_first'), n: k('board_first') }),
  room('c2', 1, 0, { ...doors('c2', 5), g: k('gate_long'), n: k('board_long') }),
  {
    ...room('c3', 1, 1, { k: 'spawner.ucd_same_again', m: 'fixture.uc_secret_lodge' }),
    objects: [{ ...left(M.at('c3', 'm')), kind: 'fixture.uc_secret_lodge_vigil' }],
  },
  room('c4', 2, 0, { g: k('stair_shy'), n: k('board_end') }),
  {
    ...room('c5', 2, 1, {
      w: 'fixture.waystone',
      g: k('lift_gate'),
      v: k('lift_wheel'),
      p: k('chest_end'),
    }),
    objects: [{ x: 6, y: 7, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('c1', 'c2', 'A'), kind: 'open' },
  { ...M.join('c2', 'c3', 'C'), kind: 'open' },
  { ...M.join('c2', 'c4', 'B'), kind: 'open' },
  { ...M.join('c4', 'c5', 'D'), kind: 'open' },
];

/** The doors of a stretch, each knowing how far it is from the beginning. */
const stretch = (id: 'c1' | 'c2', of: number, runs: number): FixtureDef[] =>
  Array.from({ length: of }, (_, i) => {
    const at = M.at(id, String(i + 1));
    const from = M.at(id, id === 'c1' ? 'X' : 'A');
    return againDoor(`uc9_${id}_door_${i + 1}`, {
      hall: id,
      nth: i,
      of,
      runs,
      start: [from.x + 2 - at.x, from.y - at.y],
      done: `uc.straight.${id}`,
    });
  });

const PARTS: FixtureDef[] = [
  ...['c1', 'c2', 'c3', 'c4', 'c5'].map((r) => hangingLamp(`uc9_lamp_${r}`)),
  ...stretch('c1', 3, 1),
  ...stretch('c2', 5, 5),
  gate('uc9_gate_first', undefined, { flagGate: 'uc.straight.c1' }),
  gate('uc9_gate_long', undefined, { flagGate: 'uc.straight.c2' }),
  reading('uc9_board_first', 'board'),
  reading('uc9_board_long', 'board'),
  reading('uc9_board_end', 'board'),
  gate('uc9_stair_shy', undefined, {
    sprite: 'prop.uc_shy_stair',
    under: { is: 'shy', ticks: 45, px: 92, dir: 0 },
  }),
  ...tucked(
    ID,
    'lodge',
    { items: [{ item: 'item.silk_cloth', qty: 6 }], coin: 820 },
    { skill: 'skill.stealth', points: 50 },
  ),
  strongbox(ID, 9, 70, { items: [{ item: 'item.skysteel_ingot', qty: 1 }], coin: 600 }),
  ...liftParts(9),
  chest(ID, 'uc9_chest_end', { items: [{ item: 'item.yesterdays_coat', qty: 1 }], coin: 740 }),
];

/** The Long Straight. Its mouth is the stair past the Weigher. */
export const LONG_STRAIGHT = defineDungeon({
  id: ID,
  prefix: 'uc9',
  origin: STRAIGHT_ORIGIN,
  theme: 'uc9',
  keys: {},
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: WEIGHING_STAIR,
    exit: M.at('c1', 'X'),
    kind: 'fixture.uc9_mouth',
    exitKind: 'fixture.uc9_exit',
    more: stairDown(9),
  },
  doors: [liftDoor(9, 'c5', M.at('c5', 'Y'))],
  def: { skills: [], entrance: 'c1', region: 'undercroft', estMinutes: 55 },
  parts: PARTS,
});

export const STRAIGHT_STAIR = LONG_STRAIGHT.regionTile('c5', M.at('c5', 'Z'));
export const STRAIGHT_STONE = LONG_STRAIGHT.regionTile('c5', M.at('c5', 'w'));
