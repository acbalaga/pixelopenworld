/**
 * The Lodestone Halls (POW-M9-09, regions/09-the-undercroft): the sixth depth, tier 6, black iron with
 * everything leaning one way. Idea: pull. A lodestone has whatever is iron, and that is your sword and your
 * plate as well as the blocks. Every hall can be passed in cloth and in plate, and not the same way.
 *
 * - The first hall (teach): a drop to be carried over, or a passage to walk against the pull.
 * - The four stones: one block, and which stone is awake.
 * - The seam: ore, and Filing Swarms.
 * - The turning hall: a fight while the four walls take it in turns.
 * - The Lodestone.
 * - The foot of the shaft.
 */
import type { FixtureDef } from '../fixtures';
import type { Lane, Way } from '../underRules';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { HALFWAY_STAIR } from './halfwayHouses';
import { bell, chest, gate, lever, plate, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  fill,
  hangingLamp,
  ironBlock,
  left,
  liftDoor,
  liftParts,
  lodestone,
  stairDown,
  strongbox,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_lodestone';
export const LODESTONE_ORIGIN = { x: 0, y: 6 * 32 } as const;

const M = roomMaps({
  // The first hall (teach).
  m1: fill([
    '############################',
    '######......_____.....######',
    '####........_____......#####',
    '###..l......_____.......1###',
    '####........_____......#####',
    '######......_____.....######',
    '#####..#############...#####',
    '####...#############...#####',
    '#X...n.#############...#####',
    '####....................A###',
    '###2....................####',
    '####...#############...#####',
    '############################',
  ]),
  // The four stones.
  m2: fill([
    '######################',
    '##########D###########',
    '##########.###########',
    '##########g###########',
    '####.....1.......#####',
    '####..............####',
    '###.....O.......p..###',
    '###...O.....O......###',
    '###4...........O...###',
    '##...............2..C#',
    '###................###',
    '###....o...........###',
    '###................###',
    '####.....3........####',
    '###................###',
    '#A..n..a.b.c.d.e.l.###',
    '###.....z.........####',
    '######################',
  ]),
  // The seam.
  m3: fill([
    '##################',
    '#####......#######',
    '###..a...k..b#####',
    '#C...........#####',
    '###..l......a..###',
    '####....k....k.###',
    '####.m....b..#####',
    '##################',
  ]),
  // The turning hall.
  m4: fill([
    '########################',
    '###########E############',
    '###########.############',
    '###########d############',
    '######...1........######',
    '#####..............#####',
    '####................####',
    '###....O........O....###',
    '###..................###',
    '##4........a..........2#',
    '###..................###',
    '###....O........O....###',
    '####................####',
    '#####..............#####',
    '######..l....3....######',
    '###########g############',
    '###########.############',
    '###########D############',
    '########################',
  ]),
  // The Lodestone.
  m5: fill([
    '##########################',
    '############F#############',
    '############.#############',
    '############g#############',
    '######..............######',
    '####..1............2..####',
    '###....................###',
    '###......N.....e.......###',
    '##......................##',
    '##..........j...........##',
    '##......................##',
    '###......w.....s.......###',
    '###....................###',
    '####..4............3..####',
    '######....n...l.....######',
    '############E#############',
    '##########################',
  ]),
  // The foot of the shaft.
  m6: fill([
    '######################',
    '#####F########Y#######',
    '#####.########.#######',
    '####...#######g#######',
    '###.....#####...######',
    '##....l............###',
    '##..w............v.###',
    '###.............p..###',
    '####......Z.....######',
    '######.......#########',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc6_${n}`;
const SWARM = 'spawner.ucd_filing_swarm';
/** The chains in the Lodestone's hall: each lets a wall have it. */
export const LODE_CHAINS = [k('chain_1'), k('chain_2'), k('chain_3'), k('chain_4')] as const;

const room = (id: string, col: number, row: number, keys: RoomKeys, reset = false): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'm1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  extra: { dark: true, ...(reset ? { reset: true as const } : {}) },
});

const SPECS: readonly RoomSpec[] = [
  room('m1', 0, 0, { '1': k('stone_over'), '2': k('stone_against'), n: k('board_first') }),
  {
    ...room(
      'm2',
      1,
      0,
      {
        '1': k('stone_n'),
        '2': k('stone_e'),
        '3': k('stone_s'),
        '4': k('stone_w'),
        a: k('wake_n'),
        b: k('wake_e'),
        c: k('wake_s'),
        d: k('wake_w'),
        e: k('wake_none'),
        o: k('block'),
        p: k('plate_block'),
        g: k('gate_block'),
        z: 'fixture.reset_post',
        n: k('board_stones'),
      },
      true,
    ),
    objects: [{ x: 11, y: 10, kind: k('dial') }],
  },
  {
    ...room('m3', 2, 0, {
      a: 'node.deepiron_vein',
      b: 'node.iron_vein',
      k: SWARM,
      m: 'fixture.uc_secret_filings',
    }),
    objects: [{ ...left(M.at('m3', 'm')), kind: 'fixture.uc_secret_filings_vigil' }],
  },
  room('m4', 1, 1, {
    '1': k('turn_n'),
    '2': k('turn_e'),
    '3': k('turn_s'),
    '4': k('turn_w'),
    a: k('arena'),
    d: k('turn_out'),
    g: k('turn_in'),
  }),
  room('m5', 1, 2, {
    '1': k('chain_1'),
    '2': k('chain_2'),
    '3': k('chain_3'),
    '4': k('chain_4'),
    N: k('rivet_1'),
    e: k('rivet_2'),
    s: k('rivet_3'),
    w: k('rivet_4'),
    g: k('gate_deep'),
    n: k('board_deep'),
    j: 'spawner.uc_lodestone',
  }),
  {
    ...room('m6', 2, 2, {
      w: 'fixture.waystone',
      g: k('lift_gate'),
      v: k('lift_wheel'),
      p: k('chest_boss'),
    }),
    objects: [{ x: 4, y: 7, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('m1', 'm2', 'A'), kind: 'open' },
  { ...M.join('m2', 'm3', 'C'), kind: 'open' },
  { ...M.join('m2', 'm4', 'D'), kind: 'open' },
  { ...M.join('m4', 'm5', 'E'), kind: 'open' },
  { ...M.join('m5', 'm6', 'F'), kind: 'open' },
];

/** From one tile of a room to a corner of a stretch of its floor, for a lane. */
const lane = (
  id: 'm1' | 'm2' | 'm4',
  mark: string,
  x: number,
  y: number,
  w: number,
  h: number,
): Lane => {
  const at = M.at(id, mark);
  return [x - at.x, y - at.y, w, h];
};

const DIAL = k('dial');
/** The four stones round the one block: thrown, a lever wakes one and lets the last one sleep. */
const FOUR = (
  [
    ['n', '1', 0],
    ['e', '2', 2],
    ['s', '3', 4],
    ['w', '4', 6],
  ] as const
).map(([n, mark, dir]) => ({ n, mark, dir: dir as Way }));

const PARTS: FixtureDef[] = [
  ...['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map((r) => hangingLamp(`uc6_lamp_${r}`)),
  lodestone('uc6_stone_over', { dir: 2, lane: lane('m1', '1', 9, 1, 11, 5) }),
  lodestone('uc6_stone_against', { dir: 6, lane: lane('m1', '2', 8, 9, 12, 2) }),
  reading('uc6_board_first', 'board'),
  ...FOUR.map(({ n, mark, dir }) =>
    lodestone(`uc6_stone_${n}`, {
      dir,
      lane: lane('m2', mark, 6, 6, 12, 7),
      when: { dial: DIAL, at: n },
    }),
  ),
  {
    kind: DIAL,
    type: 'decor',
    sprite: 'prop.uc_needle_floor',
    flat: true,
    dial: ['none', 'n', 'e', 's', 'w'],
  },
  ...['n', 'e', 's', 'w', 'none'].map((n) =>
    lever(`uc6_wake_${n}`, { sprite: `prop.uc_wake_${n}`, sets: { dial: DIAL, to: n } }),
  ),
  ironBlock('uc6_block', `${ID}.m2`, 'uc6_gate_block'),
  plate('uc6_plate_block'),
  gate('uc6_gate_block', 'uc6_plate_block'),
  reading('uc6_board_stones', 'board'),
  ...FOUR.map(({ n, mark, dir }, nth) =>
    lodestone(`uc6_turn_${n}`, {
      dir,
      lane: lane('m4', mark, 3, 5, 18, 9),
      beat: { nth, of: 4, ticks: 30 * 4 },
    }),
  ),
  {
    kind: k('arena'),
    type: 'arena',
    sprite: 'prop.uc_needle_floor',
    flat: true,
    arena: {
      radius: 56,
      doors: [k('turn_in'), k('turn_out')],
      waves: [
        { creature: 'creature.filing_swarm', count: 3 },
        { creature: 'creature.lode_crab', count: 2 },
        { creature: 'creature.filing_swarm', count: 4 },
      ],
    },
  },
  gate('uc6_turn_in', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  gate('uc6_turn_out', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  ...LODE_CHAINS.map((_, i) =>
    lever(`uc6_chain_${i + 1}`, { sprite: 'prop.uc_chain', runs: 45, perVisit: true, dungeon: ID }),
  ),
  // Struck round the way the needles point, by someone who knows what they are striking.
  ...[1, 2, 3, 4].map((n) =>
    bell(`uc6_rivet_${n}`, 'uc6_rivets', n, {
      sprite: `prop.uc_rivet_${n}`,
      needs: { skill: 'skill.tinkering', points: 50 },
      perVisit: true,
      dungeon: ID,
    }),
  ),
  reading('uc6_board_deep', 'board'),
  gate('uc6_gate_deep', undefined, { flagGate: 'cleared:boss.lodestone' }),
  ...tucked(
    ID,
    'filings',
    { items: [{ item: 'item.froststeel_ingot', qty: 3 }], coin: 520 },
    { skill: 'skill.mining', points: 65 },
  ),
  strongbox(ID, 6, 55, { items: [{ item: 'item.froststeel_ingot', qty: 2 }], coin: 420 }),
  ...liftParts(6),
  chest(
    ID,
    'uc6_chest_boss',
    { items: [{ item: 'item.north_ring', qty: 1 }], coin: 520 },
    { needsFlag: 'cleared:boss.lodestone' },
  ),
];

/** The Lodestone Halls. Their mouth is the stair at the end of the street. */
export const LODESTONE_HALLS = defineDungeon({
  id: ID,
  prefix: 'uc6',
  origin: LODESTONE_ORIGIN,
  theme: 'uc6',
  keys: {},
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: HALFWAY_STAIR,
    exit: M.at('m1', 'X'),
    kind: 'fixture.uc6_mouth',
    exitKind: 'fixture.uc6_exit',
    more: stairDown(6),
  },
  doors: [liftDoor(6, 'm6', M.at('m6', 'Y'))],
  def: {
    skills: ['skill.tinkering'],
    entrance: 'm1',
    boss: 'boss.lodestone',
    region: 'undercroft',
    estMinutes: 60,
  },
  parts: PARTS,
});

export const LODESTONE_STAIR = LODESTONE_HALLS.regionTile('m6', M.at('m6', 'Z'));
export const LODESTONE_STONE = LODESTONE_HALLS.regionTile('m6', M.at('m6', 'w'));
