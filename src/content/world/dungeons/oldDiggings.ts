/**
 * The Old Diggings (POW-M9-09, regions/09-the-undercroft): the third depth, tier 4, a mine that went on too
 * long. Idea: a rope. Pay it out behind you, swing on it, and haul things with it. It catches on corners, so
 * the way you walked matters.
 *
 * - The first ring (teach): take an end, walk it to the ring.
 * - The two cracks: a rope in the hand is a swing.
 * - The tub: too heavy to push. The winch pulls it toward the first corner the rope is caught on.
 * - The seam: ore, and Snuffers.
 * - The winch hall: a fight in a cage, for anyone who goes to the middle of it.
 * - The foot of the shaft.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { chest, gate, plate, reading } from './parts';
import { TAPROOTS_STAIR } from './taproots';
import type { DungeonEdge } from './types';
import {
  coil,
  fill,
  hangingLamp,
  hook,
  left,
  liftDoor,
  liftParts,
  ring,
  ropeWinch,
  stairDown,
  strongbox,
  tub,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_diggings';
export const DIGGINGS_ORIGIN = { x: 8 * 32, y: 0 } as const;

const M = roomMaps({
  // The first ring (teach).
  o1: fill([
    '####################',
    '####........####A###',
    '###..b.......###.###',
    '###...###.....##g###',
    '###...###...........#',
    '###........n..l....##',
    '####....####......###',
    '#####.a.####.....####',
    '######.X.###########',
    '####################',
  ]),
  // The two cracks.
  o2: fill([
    '########################',
    '####....._____....######',
    '###......_____......####',
    '#A..a...h_____H..e...###',
    '###......_____......####',
    '####.....#####...l..####',
    '####....k#####......####',
    '##############..i...####',
    '##############______####',
    '##############______####',
    '##############______####',
    '##############..j...####',
    '####................####',
    '#B..........c.......####',
    '####......###.....######',
    '########################',
  ]),
  // The tub.
  o3: fill([
    '########################',
    '###...................##',
    '##....................##',
    '##......o.............##',
    '#B.............O......##',
    '##...................F##',
    '##....................##',
    '##..l.................##',
    '###..............n....##',
    '##....................##',
    '##..w..........O......##',
    '##..............p.....##',
    '##..z.................##',
    '#############g##########',
    '#############.##########',
    '#############E##########',
    '########################',
  ]),
  // The seam.
  o4: fill([
    '##################',
    '####.......#######',
    '###..a....b..#####',
    '#F.......k....####',
    '###..l.......b.###',
    '###....k...a..####',
    '####..m....#######',
    '##################',
  ]),
  // The winch hall.
  o5: fill([
    '######################',
    '##########E###########',
    '##########.###########',
    '##########d###########',
    '#####............#####',
    '####..............####',
    '###................###',
    '###....O......O....###',
    '##..................##',
    '##........a.........##',
    '##..................##',
    '###....O......O....###',
    '###................###',
    '####......l.......####',
    '######..........######',
    '##########g###########',
    '##########.###########',
    '##########H###########',
    '######################',
  ]),
  // The foot of the shaft.
  o6: fill([
    '######################',
    '########Y#############',
    '########.#############',
    '########g#############',
    '####..v....###########',
    '#H...........w...#####',
    '####....l.......p..###',
    '#####......Z......####',
    '######..........######',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc3_${n}`;
const SNUFFER = 'spawner.ucd_snuffer';
const KEYS: RoomKeys = { w: 'fixture.waystone' };
const room = (id: string, col: number, row: number, keys: RoomKeys, reset = false): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'o1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  extra: { dark: true, ...(reset ? { reset: true as const } : {}) },
});

const SPECS: readonly RoomSpec[] = [
  room('o1', 0, 0, {
    a: k('coil_first'),
    b: k('ring_first'),
    g: k('gate_first'),
    n: k('board_first'),
  }),
  room('o2', 1, 0, {
    a: k('coil_west'),
    e: k('coil_mid'),
    c: k('coil_south'),
    h: k('hook_east'),
    H: k('hook_west'),
    i: k('hook_south'),
    j: k('hook_north'),
    k: SNUFFER,
  }),
  room(
    'o3',
    0,
    1,
    {
      o: k('tub'),
      w: k('winch'),
      p: k('plate_tub'),
      g: k('gate_tub'),
      z: 'fixture.reset_post',
      n: k('board_tub'),
    },
    true,
  ),
  {
    ...room('o4', 1, 1, {
      a: 'node.deepiron_vein',
      b: 'node.copper_vein',
      k: SNUFFER,
      m: 'fixture.uc_secret_seam',
    }),
    objects: [{ ...left(M.at('o4', 'm')), kind: 'fixture.uc_secret_seam_vigil' }],
  },
  room('o5', 0, 2, { a: k('arena'), d: k('cage_in'), g: k('cage_out') }),
  {
    ...room('o6', 1, 2, { g: k('lift_gate'), v: k('lift_wheel'), p: k('chest_shaft') }),
    objects: [{ x: 6, y: 7, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('o1', 'o2', 'A'), kind: 'open' },
  { ...M.join('o2', 'o3', 'B'), kind: 'open' },
  { ...M.join('o3', 'o4', 'F'), kind: 'open' },
  { ...M.join('o3', 'o5', 'E'), kind: 'open' },
  { ...M.join('o5', 'o6', 'H'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  ...['o1', 'o2', 'o3', 'o4', 'o5', 'o6'].map((r) => hangingLamp(`uc3_lamp_${r}`)),
  coil('uc3_coil_first', 26),
  ring('uc3_ring_first'),
  gate('uc3_gate_first', 'uc3_ring_first'),
  reading('uc3_board_first', 'board'),
  coil('uc3_coil_west', 30),
  coil('uc3_coil_mid', 30),
  coil('uc3_coil_south', 30),
  hook('uc3_hook_east', 7, 0),
  hook('uc3_hook_west', -7, 0),
  hook('uc3_hook_south', 0, 5),
  hook('uc3_hook_north', 0, -5),
  tub('uc3_tub', `${ID}.o3`, 'uc3_gate_tub', 44),
  ropeWinch('uc3_winch'),
  plate('uc3_plate_tub'),
  gate('uc3_gate_tub', 'uc3_plate_tub'),
  reading('uc3_board_tub', 'board'),
  {
    kind: k('arena'),
    type: 'arena',
    sprite: 'prop.uc_great_winch',
    flat: true,
    arena: {
      radius: 52,
      doors: [k('cage_in'), k('cage_out')],
      waves: [
        { creature: 'creature.snuffer', count: 3 },
        { creature: 'creature.root_crawler', count: 2 },
        { creature: 'creature.snuffer', count: 4 },
      ],
    },
  },
  gate('uc3_cage_in', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  gate('uc3_cage_out', undefined, { sprite: 'prop.uc_cage_door', arenaDoor: true }),
  ...tucked(
    ID,
    'seam',
    { items: [{ item: 'item.deepiron_ingot', qty: 4 }], coin: 320 },
    { skill: 'skill.mining', points: 45 },
  ),
  strongbox(ID, 3, 45, { items: [{ item: 'item.deepiron_ingot', qty: 3 }], coin: 300 }),
  ...liftParts(3),
  chest(ID, 'uc3_chest_shaft', { items: [{ item: 'item.long_rope', qty: 1 }], coin: 300 }),
];

/** The Old Diggings. Their mouth is the stair past the Taproot. */
export const DIGGINGS = defineDungeon({
  id: ID,
  prefix: 'uc3',
  origin: DIGGINGS_ORIGIN,
  theme: 'uc3',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: TAPROOTS_STAIR,
    exit: M.at('o1', 'X'),
    kind: 'fixture.uc3_mouth',
    exitKind: 'fixture.uc3_exit',
    more: stairDown(3),
  },
  doors: [liftDoor(3, 'o6', M.at('o6', 'Y'))],
  def: { skills: [], entrance: 'o1', region: 'undercroft', estMinutes: 50 },
  parts: PARTS,
});

export const DIGGINGS_STAIR = DIGGINGS.regionTile('o6', M.at('o6', 'Z'));
export const DIGGINGS_STONE = DIGGINGS.regionTile('o6', M.at('o6', 'w'));
