/**
 * The Weighing Rooms (POW-M9-09, regions/09-the-undercroft): the eighth depth, tier 8, pans and chains and
 * pale stone. Idea: weight. Everybody weighs four, and a piece of iron one or two on top. A stone off a
 * pile weighs one more, for as long as it is carried, and it stays in its room.
 *
 * - The first plate (teach): it wants exactly nine.
 * - The two beams: a bridge lies flat while its pans are even, and there are only so many stones.
 * - The thin floor and the draft: one way for the light, one for the heavy.
 * - The pit of pans: a fight with things as heavy as you are.
 * - The Weigher.
 * - The foot of the shaft.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { LISTENING_STAIR } from './listeningDark';
import { chest, gate, lever, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  fill,
  hangingLamp,
  left,
  levelBridge,
  liftDoor,
  liftParts,
  pan,
  scale,
  stairDown,
  stonePile,
  strongbox,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_weighing';
export const WEIGHING_ORIGIN = { x: 6 * 32, y: 6 * 32 } as const;

const M = roomMaps({
  // The first plate (teach).
  w1: fill([
    '####################',
    '#######A############',
    '#######.############',
    '#######g############',
    '####.......#########',
    '###.........########',
    '##...n...p...#######',
    '##...........#######',
    '#X...s...l...#######',
    '##...........#######',
    '###.........########',
    '####.......#########',
    '####################',
  ]),
  // The two beams.
  w2: fill([
    '##############################',
    '####......####......###....###',
    '###........__........__.....##',
    '###..1..2..__..3..4..__..5..##',
    '###........__........__.....##',
    '#A.........q.........r.....B##',
    '###........__........__.....##',
    '###...n....__....l...__..t..##',
    '###........__........__.....##',
    '####......####......###..C.###',
    '##############################',
  ]),
  // The thin floor and the draft.
  w3: fill([
    '##############################',
    '#####....................#####',
    '###......................#####',
    '###.....................d.####',
    '###..s...................#####',
    '###......#############.....###',
    '#B...n...#############...l.D##',
    '###......#############.....###',
    '###......................#####',
    '###....f.................#####',
    '####.....................#####',
    '##############################',
  ]),
  // The counting house: a side room off the beams.
  w4: fill([
    '################',
    '####......######',
    '###........#####',
    '###..u..m..#####',
    '##..........####',
    '###..l.....#####',
    '####......######',
    '#######C########',
    '################',
  ]),
  // The Weigher, and before it the pit of pans.
  w5: fill([
    '############################',
    '#############F##############',
    '#############.##############',
    '#############g##############',
    '######................######',
    '####....................####',
    '###..1................2..###',
    '###......................###',
    '##........................##',
    '##..s..........j.......v..##',
    '##........................##',
    '###......................###',
    '###..3................4..###',
    '####....................####',
    '######...n....q....l..######',
    '#############E##############',
    '############################',
  ]),
  w6: fill([
    '######################',
    '###########D##########',
    '###########.##########',
    '###########i##########',
    '#####............#####',
    '####..............####',
    '###....O......O....###',
    '##..................##',
    '##........a.........##',
    '##..................##',
    '###....O......O....###',
    '####......l.......####',
    '#####............#####',
    '###########o##########',
    '###########.##########',
    '###########E##########',
    '######################',
  ]),
  // The foot of the shaft.
  w7: fill([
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

const k = (n: string): string => `fixture.uc8_${n}`;
/** The four chains over the Weigher's pans. */
export const WEIGHER_CHAINS = [k('chain_1'), k('chain_2'), k('chain_3'), k('chain_4')] as const;

const room = (id: string, col: number, row: number, keys: RoomKeys): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'w1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  extra: { dark: true },
});

const SPECS: readonly RoomSpec[] = [
  room('w1', 0, 0, {
    s: k('pile_first'),
    p: k('scale_first'),
    g: k('gate_first'),
    n: k('board_first'),
  }),
  room('w2', 1, 0, {
    '1': k('pan_1a'),
    '2': k('pan_1b'),
    '3': k('pan_2a'),
    '4': k('pan_2b'),
    '5': k('pan_2c'),
    q: k('beam_1'),
    r: k('beam_2'),
    t: k('catch'),
    n: k('board_beams'),
  }),
  room('w3', 0, 1, {
    s: k('pile_ways'),
    d: k('draft'),
    f: k('thin'),
    n: k('board_ways'),
  }),
  {
    ...room('w4', 2, 0, { u: k('strongbox'), m: 'fixture.uc_secret_scales' }),
    objects: [{ ...left(M.at('w4', 'm')), kind: 'fixture.uc_secret_scales_vigil' }],
  },
  room('w5', 1, 2, {
    '1': k('chain_1'),
    '2': k('chain_2'),
    '3': k('chain_3'),
    '4': k('chain_4'),
    s: k('pile_west'),
    v: k('pile_east'),
    q: k('trade'),
    g: k('gate_deep'),
    n: k('board_deep'),
    j: 'spawner.uc_weigher',
  }),
  room('w6', 1, 1, { a: k('arena'), i: k('pit_in'), o: k('pit_out') }),
  room('w7', 2, 2, {
    w: 'fixture.waystone',
    g: k('lift_gate'),
    v: k('lift_wheel'),
    p: k('chest_boss'),
  }),
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('w1', 'w2', 'A'), kind: 'open' },
  { ...M.join('w2', 'w3', 'B'), kind: 'open' },
  { ...M.join('w2', 'w4', 'C'), kind: 'open' },
  { ...M.join('w3', 'w6', 'D'), kind: 'open' },
  { ...M.join('w6', 'w5', 'E'), kind: 'open' },
  { ...M.join('w5', 'w7', 'F'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  ...['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'].map((r) => hangingLamp(`uc8_lamp_${r}`)),
  stonePile('uc8_pile_first', 6),
  scale('uc8_scale_first', 9),
  gate('uc8_gate_first', 'uc8_scale_first'),
  reading('uc8_board_first', 'stone'),
  // Nine stones in the room, and no pile. The first beam can lose two and hang level.
  pan('uc8_pan_1a', 'one', 'a', 4),
  pan('uc8_pan_1b', 'one', 'b', 2),
  pan('uc8_pan_2a', 'two', 'a', 0),
  pan('uc8_pan_2b', 'two', 'b', 1),
  pan('uc8_pan_2c', 'two', 'b', 2),
  levelBridge('uc8_beam_1', 'one', 'uc8_catch', 2, 1),
  levelBridge('uc8_beam_2', 'two', 'uc8_catch', 2, 1),
  // From the far side both bridges can be pinned down flat, for good.
  lever('uc8_catch', { latch: true }),
  reading('uc8_board_beams', 'stone'),
  stonePile('uc8_pile_ways', 6),
  {
    kind: k('draft'),
    type: 'decor',
    sprite: 'prop.uc_draft',
    size: 14,
    under: { is: 'draft', dir: 6, lane: [-15, -2, 13, 4], holds: 10 },
  },
  {
    kind: k('thin'),
    type: 'decor',
    sprite: 'prop.uc_thin',
    size: 0,
    flat: true,
    under: { is: 'thin', lane: [3, -1, 11, 3], bears: 6, back: [0, 0] },
  },
  reading('uc8_board_ways', 'stone'),
  {
    kind: k('arena'),
    type: 'arena',
    sprite: 'prop.uc_needle_floor',
    flat: true,
    arena: {
      radius: 52,
      doors: [k('pit_in'), k('pit_out')],
      waves: [
        { creature: 'creature.counterweight', count: 2 },
        { creature: 'creature.pan_wight', count: 3 },
        { creature: 'creature.counterweight', count: 3 },
      ],
    },
  },
  gate('uc8_pit_in', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  gate('uc8_pit_out', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  stonePile('uc8_pile_west', 6),
  stonePile('uc8_pile_east', 6),
  ...WEIGHER_CHAINS.map((_, i) =>
    lever(`uc8_chain_${i + 1}`, { sprite: 'prop.uc_chain', runs: 45, perVisit: true, dungeon: ID }),
  ),
  // Something worth as much to you as passing is. It comes back.
  lever('uc8_trade', {
    sprite: 'prop.uc_pan',
    size: 14,
    latch: true,
    needs: { skill: 'skill.bartering', points: 60 },
    perVisit: true,
    dungeon: ID,
  }),
  reading('uc8_board_deep', 'stone'),
  gate('uc8_gate_deep', undefined, { flagGate: 'cleared:boss.weigher' }),
  ...tucked(
    ID,
    'scales',
    { items: [{ item: 'item.star_iron_ingot', qty: 3 }], coin: 720 },
    { skill: 'skill.bartering', points: 70 },
  ),
  strongbox(ID, 8, 65, { items: [{ item: 'item.star_iron_ingot', qty: 2 }], coin: 540 }),
  ...liftParts(8),
  chest(
    ID,
    'uc8_chest_boss',
    { items: [{ item: 'item.honest_pan', qty: 1 }], coin: 680 },
    { needsFlag: 'cleared:boss.weigher' },
  ),
];

/** The Weighing Rooms. Their mouth is the stair past the choir. */
export const WEIGHING_ROOMS = defineDungeon({
  id: ID,
  prefix: 'uc8',
  origin: WEIGHING_ORIGIN,
  theme: 'uc8',
  keys: {},
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: LISTENING_STAIR,
    exit: M.at('w1', 'X'),
    kind: 'fixture.uc8_mouth',
    exitKind: 'fixture.uc8_exit',
    more: stairDown(8),
  },
  doors: [liftDoor(8, 'w7', M.at('w7', 'Y'))],
  def: {
    skills: ['skill.bartering'],
    entrance: 'w1',
    boss: 'boss.weigher',
    region: 'undercroft',
    estMinutes: 65,
  },
  parts: PARTS,
});

export const WEIGHING_STAIR = WEIGHING_ROOMS.regionTile('w7', M.at('w7', 'Z'));
export const WEIGHING_STONE = WEIGHING_ROOMS.regionTile('w7', M.at('w7', 'w'));
