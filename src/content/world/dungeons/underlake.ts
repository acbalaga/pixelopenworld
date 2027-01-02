/**
 * The Underlake (POW-M9-09, regions/09-the-undercroft): the fourth depth, tier 5, a black lake under a stone
 * sky. Idea: a shoal of light. Glowing fish follow whatever drops in the water, and the stones across only
 * show where the shoal is.
 *
 * - The landing (teach): two sets of stones and an island between.
 * - The narrows: islands, and four places the shoal can be.
 * - The fishing shelf.
 * - The shallows: Glass Eels, and a dry way round for anybody who looks.
 * - The deep basin (boss): Old Lanternjaw puts out the shoal and leaves its own light to steer by. Without a
 *   fight: catch it, on a proper line, and let it go (Fishing 45).
 */
import { UC_FLAME } from '../../balance/undercroft';
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { DIGGINGS_STAIR } from './oldDiggings';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import {
  crumbs,
  fill,
  hangingLamp,
  left,
  liftDoor,
  liftParts,
  shoal,
  shoalDial,
  stairDown,
  strongbox,
  stones,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_underlake';
export const UNDERLAKE_ORIGIN = { x: 5 * 32, y: 3 * 32 } as const;

const M = roomMaps({
  // The landing (teach).
  l1: fill([
    '##################',
    '########A#########',
    '######.....#######',
    '#####.2...l.######',
    '####~~~~t~~~~#####',
    '###~~~~~.~~~~~####',
    '###~~~~~.~~~~~####',
    '###~~~2..1~~~~####',
    '###~~~~~r~~~~~####',
    '###~~~~~.~~~~~####',
    '####~~~~.~~~~#####',
    '#C.......1####',
    '######..X.n.######',
    '##################',
  ]),
  // The narrows.
  l2: fill([
    '##########################',
    '####...~~~~~~~~~~~~~~#####',
    '###....~~~~12..~~~~~~~####',
    '#A.....r.......~~~~~~~####',
    '###..1.~~~~....~~~~~~~####',
    '####...~~~~~t~~~~~~~~~####',
    '#####~~~~~~~.~~~~~~~~~####',
    '####~~~~~~~~.~~~~~~~~~####',
    '###~~~~~~~....2.~~~~3..###',
    '###.4~~~~~......u.....B###',
    '###p.v.....4.3~~~~~~.l####',
    '####~~~~~~~~~~~~~~~~~~####',
    '##########################',
  ]),
  // The fishing shelf.
  l3: fill([
    '####################',
    '###......~~~~#######',
    '##..l....~~~~~######',
    '##.......~~~~~~#####',
    '##..q.......~~~~####',
    '###.....m........C##',
    '####......~~~~~~####',
    '######..~~~~~~######',
    '####################',
  ]),
  // The shallows.
  l4: fill([
    '##################',
    '#######D##########',
    '#####.....########',
    '####wwwwwww.######',
    '###wwwwewwwww#####',
    '#B..wwwwwwwwww####',
    '###.wwwwwewwwl.###',
    '###...wwwwww...###',
    '####....wwww...###',
    '######...ew..#####',
    '##################',
  ]),
  // The deep basin.
  l5: fill([
    '##########################',
    '############F#############',
    '############.#############',
    '############g#############',
    '######..............######',
    '####..wwwwwwwwwwwwww..####',
    '###..wwwwwwwwwwwwwwww..###',
    '###.wwwwwww..wwwwwwwww.###',
    '##..wwwwww....wwwwwwww..##',
    '##1.wwwwww....wwjwwwww.2##',
    '##..wwwwwww..wwwwwwwww..##',
    '###.wwwwwwwwwwwwwwwwww.###',
    '###..wwwwwwwwwwwwwwww..###',
    '####..wwwwwwwwwwwwww..####',
    '######....n..q.3....######',
    '############D#############',
    '##########################',
  ]),
  // Past it: a Waystone, the lift, and the way down.
  l6: fill([
    '######################',
    '#####F########Y#######',
    '#####.########.#######',
    '####...#######g#######',
    '###.....#####...######',
    '##....l............###',
    '##..w............v.###',
    '###....~~~~.....p..###',
    '####...~~~~.Z...######',
    '######.......#########',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc4_${n}`;
/** The three posts of the deep basin: crumbs off one of them, and the shoal lights the whole of it for a while. */
export const BASIN_POSTS = [k('post_1'), k('post_2'), k('post_3')] as const;

const KEYS: RoomKeys = { w: 'wade@', e: 'wade@spawner.ucd_glass_eel' };
const room = (
  id: string,
  col: number,
  row: number,
  keys: RoomKeys,
  more: Partial<RoomSpec> = {},
): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'l1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  extra: { dark: true },
  ...more,
});

const SPECS: readonly RoomSpec[] = [
  room(
    'l1',
    0,
    0,
    {
      '1': k('crumbs_1a'),
      '2': k('crumbs_1b'),
      r: k('stones_1a'),
      t: k('stones_1b'),
      n: k('board_first'),
    },
    {
      objects: [
        { x: 5, y: 6, kind: k('shoal_1') },
        { x: 11, y: 5, kind: k('dial_1') },
      ],
    },
  ),
  room(
    'l2',
    1,
    0,
    {
      '1': k('crumbs_2a'),
      '2': k('crumbs_2b'),
      '3': k('crumbs_2c'),
      '4': k('crumbs_2d'),
      r: k('stones_2a'),
      t: k('stones_2b'),
      u: k('stones_2c'),
      v: k('stones_2d'),
      p: k('chest_nook'),
    },
    {
      objects: [
        { x: 18, y: 5, kind: k('shoal_2') },
        { x: 17, y: 2, kind: k('dial_2') },
      ],
    },
  ),
  room(
    'l3',
    0,
    1,
    { m: 'fixture.uc_secret_shelf', q: 'fixture.rest_point' },
    {
      objects: [
        { ...left(M.at('l3', 'm')), kind: 'fixture.uc_secret_shelf_vigil' },
        { x: 9, y: 2, kind: 'node.fishing_underlake' },
        { x: 12, y: 4, kind: 'node.fishing_underlake' },
        { x: 10, y: 6, kind: 'node.fishing_underlake' },
      ],
    },
  ),
  room('l4', 2, 0, {}),
  room('l5', 2, 1, {
    '1': k('post_1'),
    '2': k('post_2'),
    '3': k('post_3'),
    g: k('gate_deep'),
    q: k('line'),
    n: k('board_basin'),
    j: 'wade@spawner.uc_lanternjaw',
  }),
  room(
    'l6',
    2,
    2,
    { w: 'fixture.waystone', g: k('lift_gate'), v: k('lift_wheel'), p: k('chest_boss') },
    { objects: [{ x: 4, y: 7, kind: k('strongbox') }] },
  ),
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('l1', 'l2', 'A'), kind: 'open' },
  { ...M.join('l1', 'l3', 'C'), kind: 'open' },
  { ...M.join('l2', 'l4', 'B'), kind: 'open' },
  { ...M.join('l4', 'l5', 'D'), kind: 'open' },
  { ...M.join('l5', 'l6', 'F'), kind: 'open' },
];

const NEAR = 44;
const PARTS: FixtureDef[] = [
  ...['l1', 'l2', 'l3', 'l4', 'l6'].map((r) => hangingLamp(`uc4_lamp_${r}`)),
  reading('uc4_board_first', 'board'),
  shoal('uc4_shoal_1', 'uc4_dial_1', [
    [0, 0],
    [4, 3],
    [4, -1],
  ]),
  shoalDial('uc4_dial_1', 3),
  crumbs('uc4_crumbs_1a', 'uc4_dial_1', 1),
  crumbs('uc4_crumbs_1b', 'uc4_dial_1', 2),
  stones('uc4_stones_1a', 'uc4_shoal_1', 1, 3, NEAR),
  stones('uc4_stones_1b', 'uc4_shoal_1', 1, 3, NEAR),
  shoal('uc4_shoal_2', 'uc4_dial_2', [
    [0, 0],
    [-9, -1],
    [-7, 1],
    [0, 5],
    [-11, 6],
  ]),
  shoalDial('uc4_dial_2', 5),
  crumbs('uc4_crumbs_2a', 'uc4_dial_2', 1),
  crumbs('uc4_crumbs_2b', 'uc4_dial_2', 2),
  crumbs('uc4_crumbs_2c', 'uc4_dial_2', 3),
  crumbs('uc4_crumbs_2d', 'uc4_dial_2', 4),
  stones('uc4_stones_2a', 'uc4_shoal_2', 4, 1, NEAR),
  stones('uc4_stones_2b', 'uc4_shoal_2', 1, 3, NEAR),
  stones('uc4_stones_2c', 'uc4_shoal_2', 4, 1, NEAR),
  stones('uc4_stones_2d', 'uc4_shoal_2', 5, 1, NEAR),
  chest(ID, 'uc4_chest_nook', { items: [{ item: 'item.pearl', qty: 2 }], coin: 220 }),
  ...[1, 2, 3].map((n) =>
    lever(`uc4_post_${n}`, {
      sprite: 'prop.uc_crumbs',
      size: 10,
      runs: UC_FLAME.shoalTicks,
      glows: true,
      perVisit: true,
      dungeon: ID,
    }),
  ),
  skilled('uc4_line', 'fishing', 45, { sprite: 'prop.uc_line', perVisit: true, dungeon: ID }),
  gate('uc4_gate_deep', undefined, { flagGate: 'cleared:boss.lanternjaw' }),
  reading('uc4_board_basin', 'board'),
  ...tucked(
    ID,
    'shelf',
    { items: [{ item: 'item.pearl', qty: 4 }], coin: 380 },
    { skill: 'skill.fishing', points: 55 },
  ),
  strongbox(ID, 4, 50, { items: [{ item: 'item.pearl', qty: 2 }], coin: 340 }),
  ...liftParts(4),
  chest(
    ID,
    'uc4_chest_boss',
    { items: [{ item: 'item.shoal_jar', qty: 1 }], coin: 420 },
    { needsFlag: 'cleared:boss.lanternjaw' },
  ),
];

/** The Underlake. Its mouth is the stair at the foot of the Old Diggings. */
export const UNDERLAKE = defineDungeon({
  id: ID,
  prefix: 'uc4',
  origin: UNDERLAKE_ORIGIN,
  theme: 'uc4',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: DIGGINGS_STAIR,
    exit: M.at('l1', 'X'),
    kind: 'fixture.uc4_mouth',
    exitKind: 'fixture.uc4_exit',
    more: stairDown(4),
  },
  doors: [liftDoor(4, 'l6', M.at('l6', 'Y'))],
  def: {
    skills: ['skill.fishing'],
    entrance: 'l1',
    boss: 'boss.lanternjaw',
    region: 'undercroft',
    estMinutes: 50,
  },
  parts: PARTS,
});

export const UNDERLAKE_STAIR = UNDERLAKE.regionTile('l6', M.at('l6', 'Z'));
export const UNDERLAKE_STONE = UNDERLAKE.regionTile('l6', M.at('l6', 'w'));
