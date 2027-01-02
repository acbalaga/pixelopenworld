/**
 * The Bottom (POW-M9-09, regions/09-the-undercroft): the tenth depth, tier 8 and hard, one hall bigger than any
 * other. Idea: dark, on purpose. The way in needs every lamp lit. What is behind it needs every lamp out.
 *
 * - The landing (teach): the first lamp, that can be put out again.
 * - The four aisles: a lamp in each, and one in the crossing, with Dreams about.
 * - The Sleeper: four lamps of its own, and each that burns wakes another part of it.
 * - Under everything: a Waystone and the last lift.
 */
import { UC_FLAME } from '../../balance/undercroft';
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { STRAIGHT_STAIR } from './longStraight';
import { chest, gate, lever, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  fill,
  hangingLamp,
  left,
  liftDoor,
  liftParts,
  stairDown,
  strongbox,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_bottom';
export const BOTTOM_ORIGIN = { x: 0, y: 9 * 32 } as const;

const M = roomMaps({
  // The landing (teach).
  z1: fill([
    '##################',
    '######......######',
    '####..........####',
    '###...O....O...###',
    '#X..........1..A##',
    '###...O....O...###',
    '####....n.....####',
    '######......######',
    '##################',
  ]),
  // The crossing.
  z2: fill([
    '##########################',
    '############F#############',
    '############.#############',
    '############g#############',
    '######..............######',
    '####....O......O....######',
    '###..................#####',
    '###...O..........O....B###',
    '##......................##',
    '#A..........2...........##',
    '##......................##',
    '###...O..........O.....C##',
    '###..................#####',
    '####....O......O....######',
    '######..............######',
    '############.#############',
    '############D#############',
    '##########################',
  ]),
  // The east aisle.
  z3: fill([
    '####################',
    '####............####',
    '##....O......O....##',
    '#B.......k........##',
    '##....O......O..3.##',
    '####............####',
    '####################',
  ]),
  // The low aisle, where the ceiling came down.
  z4: fill([
    '####################',
    '#####....###....####',
    '##.....k..##......##',
    '#C.........#..k...##',
    '##....##......4...##',
    '####..###.......####',
    '####################',
  ]),
  // The south aisle.
  z5: fill([
    '##################',
    '########D#########',
    '########.#########',
    '####..........####',
    '###...O....O...###',
    '###..k.........###',
    '###...O....O...###',
    '###......k.....###',
    '####..5.....m.####',
    '######......######',
    '##################',
  ]),
  // The Sleeper.
  z6: fill([
    '##################################',
    '################H#################',
    '################.#################',
    '################h#################',
    '########..................########',
    '######......................######',
    '#####........................#####',
    '####...a..................b...####',
    '###............................###',
    '###............................###',
    '##..............................##',
    '##..............j...............##',
    '##..............................##',
    '###............................###',
    '###............................###',
    '####...c..................d...####',
    '#####........................#####',
    '######...........q..........######',
    '########......n...........########',
    '################F#################',
    '##################################',
  ]),
  // Under everything.
  z7: fill([
    '####################',
    '########Y###########',
    '########.###########',
    '########g###########',
    '####.v......l..#####',
    '###..............###',
    '##....w.......p...##',
    '###..............###',
    '####............####',
    '#########.##########',
    '#########H##########',
    '####################',
  ]),
});

const k = (n: string): string => `fixture.uc10_${n}`;
const DREAM = 'spawner.ucd_dream';
/** The Sleeper's own lamps. They burn down by themselves, and it puts them out as well. */
export const SLEEPER_LAMPS = [k('sleep_1'), k('sleep_2'), k('sleep_3'), k('sleep_4')] as const;
/** The way in stands open for good once all five have been lit together. */
export const BOTTOM_FLAG = 'uc.bottom.open';

const room = (id: string, col: number, row: number, keys: RoomKeys): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'z1'),
  keys,
  extra: { dark: true },
});

const SPECS: readonly RoomSpec[] = [
  room('z1', 0, 0, { '1': k('wick_1'), n: k('board_first') }),
  room('z2', 1, 0, { '2': k('wick_2'), g: k('gate_deep') }),
  room('z3', 2, 0, { '3': k('wick_3'), k: DREAM }),
  room('z4', 2, 1, { '4': k('wick_4'), k: DREAM }),
  {
    ...room('z5', 0, 1, { '5': k('wick_5'), k: DREAM, m: 'fixture.uc_secret_pillow' }),
    objects: [{ ...left(M.at('z5', 'm')), kind: 'fixture.uc_secret_pillow_vigil' }],
  },
  room('z6', 0, 2, {
    a: k('sleep_1'),
    b: k('sleep_2'),
    c: k('sleep_3'),
    d: k('sleep_4'),
    q: k('lull'),
    h: k('gate_under'),
    n: k('board_deep'),
    j: 'spawner.uc_sleeper',
  }),
  {
    ...room('z7', 2, 2, {
      l: k('lamp_z7'),
      w: 'fixture.waystone',
      g: k('lift_gate'),
      v: k('lift_wheel'),
      p: k('chest_boss'),
    }),
    objects: [{ x: 4, y: 7, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('z1', 'z2', 'A'), kind: 'open' },
  { ...M.join('z2', 'z3', 'B'), kind: 'open' },
  { ...M.join('z2', 'z4', 'C'), kind: 'open' },
  { ...M.join('z2', 'z5', 'D'), kind: 'open' },
  { ...M.join('z2', 'z6', 'F'), kind: 'open' },
  { ...M.join('z6', 'z7', 'H'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  ...[1, 2, 3, 4, 5].map((n) =>
    lever(`uc10_wick_${n}`, {
      sprite: `prop.uc_wick_${n}`,
      size: 10,
      glows: true,
      ring: 7,
      under: { is: 'wick', nth: n, of: 5, opens: BOTTOM_FLAG },
    }),
  ),
  reading('uc10_board_first', 'stone'),
  gate('uc10_gate_deep', undefined, { flagGate: BOTTOM_FLAG }),
  ...[1, 2, 3, 4].map((n) =>
    lever(`uc10_sleep_${n}`, {
      sprite: 'prop.uc_lamp',
      size: 10,
      glows: true,
      runs: UC_FLAME.sleeperTicks,
      perVisit: true,
      dungeon: ID,
    }),
  ),
  lever('uc10_lull', {
    sprite: 'prop.uc_bedside',
    size: 14,
    perVisit: true,
    dungeon: ID,
    under: { is: 'lull', skills: ['skill.performance', 'skill.taming'], points: 70 },
  }),
  reading('uc10_board_deep', 'stone'),
  gate('uc10_gate_under', undefined, { flagGate: 'cleared:boss.sleeper' }),
  hangingLamp('uc10_lamp_z7'),
  ...tucked(
    ID,
    'pillow',
    { items: [{ item: 'item.skysteel_ingot', qty: 3 }], coin: 940 },
    { skill: 'skill.survival', points: 60 },
  ),
  strongbox(ID, 10, 75, { items: [{ item: 'item.skysteel_ingot', qty: 2 }], coin: 700 }),
  ...liftParts(10),
  chest(
    ID,
    'uc10_chest_boss',
    { items: [{ item: 'item.skysteel_ingot', qty: 2 }], coin: 1000 },
    { needsFlag: 'cleared:boss.sleeper', setsFlag: 'uc.tune' },
  ),
];

/** The Bottom. Its mouth is the last stair there is. */
export const THE_BOTTOM = defineDungeon({
  id: ID,
  prefix: 'uc10',
  origin: BOTTOM_ORIGIN,
  theme: 'uc10',
  keys: {},
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: STRAIGHT_STAIR,
    exit: M.at('z1', 'X'),
    kind: 'fixture.uc10_mouth',
    exitKind: 'fixture.uc10_exit',
    more: stairDown(10),
  },
  doors: [liftDoor(10, 'z7', M.at('z7', 'Y'))],
  def: {
    skills: ['skill.performance', 'skill.taming'],
    entrance: 'z1',
    boss: 'boss.sleeper',
    region: 'undercroft',
    estMinutes: 75,
  },
  parts: PARTS,
});

export const BOTTOM_STONE = THE_BOTTOM.regionTile('z7', M.at('z7', 'w'));
