/**
 * The Taproots (POW-M9-09, regions/09-the-undercroft): the second depth, tier 4, where the roots of
 * everything above come down. Idea: roots move. They shrink from light, and they reach for water. Carry
 * one or the other to open a way, or to close it behind you.
 *
 * - The first root (teach): a lamp by a gate of roots.
 * - The carried flame: two gates that open for whoever has a light, and shut after them.
 * - The spring: a drop, and roots that reach over it to wet hands.
 * - The fed channel: what the spring's sluice does farther on.
 * - The rootlets' hollow.
 * - The deep bed (boss): the Taproot comes up wherever it is dark. Light every bowl and it runs out of
 *   places. Without a fight: lead the spring round to it (Farming 35).
 */
import { UC_FLAME } from '../../balance/undercroft';
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { CELLARS_STAIR } from './cellars';
import { roomMaps, type RoomKeys } from './draw';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import {
  fedRoot,
  fill,
  hangingLamp,
  left,
  liftDoor,
  liftParts,
  shyRoot,
  spring,
  stairDown,
  strongbox,
  thirstyRoot,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_taproots';
export const TAPROOTS_ORIGIN = { x: 5 * 32, y: 0 } as const;

const M = roomMaps({
  // The foot of the stair (teach).
  t1: fill([
    '################',
    '#######A########',
    '#######.########',
    '#######g########',
    '#####.....######',
    '###...l....#####',
    '##......n...####',
    '##....y.....####',
    '###........#####',
    '#####....#######',
    '######X#########',
    '################',
  ]),
  // The carried flame.
  t2: fill([
    '####################',
    '#########B##########',
    '#########.##########',
    '#########h##########',
    '######.......#######',
    '####....k......#####',
    '###.............####',
    '####.j.........G####',
    '#########g##########',
    '######.......#######',
    '####...........#####',
    '#C.....f..l.....####',
    '####...........#####',
    '#######.A.##########',
    '####################',
  ]),
  // The spring.
  t3: fill([
    '######################',
    '####.....#____###..###',
    '###o.....______....l##',
    '##.......______.....##',
    '##..v....r..........C#',
    '##.......______.....##',
    '###..p...______..m..##',
    '####....#______....###',
    '######################',
  ]),
  // The rootlets' hollow.
  t4: fill([
    '################',
    '####......######',
    '###..y....y.####',
    '#G...........###',
    '###....l....####',
    '###..y...m..####',
    '####..p..#######',
    '################',
  ]),
  // The fed channel.
  t5: fill([
    '####################',
    '##########D#########',
    '##########.#########',
    '##########g#########',
    '######........######',
    '####.........l.#####',
    '####...........#####',
    '#####r........######',
    '#####.........######',
    '#####.........######',
    '####...k....k..#####',
    '###..s..........####',
    '####....j......#####',
    '########.B.#########',
    '####################',
  ]),
  // The deep bed.
  t6: fill([
    '########################',
    '###########E############',
    '###########.############',
    '###########g############',
    '######............######',
    '####..1..........2..####',
    '###..................###',
    '###..................###',
    '##....................##',
    '##.........w..........##',
    '##....................##',
    '###..................###',
    '###..................###',
    '####..3..........4..####',
    '######......5.....######',
    '########.q..n...########',
    '###########D############',
    '########################',
  ]),
  // Past it: the lift, a Waystone, and the way down.
  t7: fill([
    '######################',
    '#####E########Y#######',
    '#####.########.#######',
    '####...#######g#######',
    '###.....#####...######',
    '##........l........###',
    '##..w............v.###',
    '###.............p..###',
    '####....Z.......######',
    '######.......#########',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc2_${n}`;
const CRAWLER = 'spawner.ucd_root_crawler';
const GRUB = 'spawner.ucd_lamp_grub';
/** The five bowls of the deep bed, and the hole in the floor beside each, in tiles from the middle. */
export const TAPROOT_HOLES = [
  { lamp: k('bowl_1'), at: [-5, -3] },
  { lamp: k('bowl_2'), at: [6, -3] },
  { lamp: k('bowl_3'), at: [-5, 3] },
  { lamp: k('bowl_4'), at: [6, 3] },
  { lamp: k('bowl_5'), at: [1, 4] },
] as const;

const KEYS: RoomKeys = { w: 'fixture.waystone', y: 'spawner.ucd_rootlet' };
const room = (id: string, col: number, row: number, keys: RoomKeys, dark = true): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 't1'),
  keys: { l: k(`lamp_${id}`), ...keys },
  ...(dark ? { extra: { dark: true as const } } : {}),
});

const SPECS: readonly RoomSpec[] = [
  room('t1', 0, 0, { g: k('root_1'), n: k('board_first') }),
  room('t2', 1, 0, {
    f: k('flame_low'),
    j: k('flame_high'),
    g: k('root_2'),
    h: k('root_3'),
    k: CRAWLER,
  }),
  room('t3', 0, 1, {
    r: k('reach'),
    v: k('sluice'),
    m: k('spring'),
    o: k('spring_far'),
    p: k('chest_spring'),
  }),
  {
    ...room('t4', 1, 1, { p: k('chest_hollow'), m: 'fixture.uc_secret_hollow' }),
    objects: [
      { ...left(M.at('t4', 'm')), kind: 'fixture.uc_secret_hollow_vigil' },
      { x: 4, y: 3, kind: k('strongbox') },
    ],
  },
  room('t5', 2, 0, {
    r: k('fed'),
    g: k('root_4'),
    j: k('flame_fed'),
    s: 'rootcoil',
    k: GRUB,
  }),
  room('t6', 2, 1, {
    '1': k('bowl_1'),
    '2': k('bowl_2'),
    '3': k('bowl_3'),
    '4': k('bowl_4'),
    '5': k('bowl_5'),
    g: k('root_deep'),
    q: k('channel'),
    n: k('board_bed'),
    w: 'spawner.uc_taproot',
  }),
  room('t7', 2, 2, { g: k('lift_gate'), v: k('lift_wheel'), p: k('chest_boss') }),
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('t1', 't2', 'A'), kind: 'open' },
  { ...M.join('t2', 't5', 'B'), kind: 'open' },
  { ...M.join('t2', 't3', 'C'), kind: 'open' },
  { ...M.join('t2', 't4', 'G'), kind: 'open' },
  { ...M.join('t5', 't6', 'D'), kind: 'open' },
  { ...M.join('t6', 't7', 'E'), kind: 'open' },
];

/** A bowl of oil that burns a while and goes out. It lights the room, and keeps nothing off. */
const bowl = (n: number): FixtureDef =>
  lever(`uc2_bowl_${n}`, {
    sprite: 'prop.uc_bowl',
    runs: UC_FLAME.bowlTicks,
    glows: true,
    perVisit: true,
    dungeon: ID,
    onElement: { ember: 'open' },
  });
/** A fire that never goes out, to take a light from. */
const flame = (name: string): FixtureDef =>
  lever(name, {
    sprite: 'prop.uc_flame',
    size: 12,
    flame: 'shrine',
    litAtStart: true,
    glows: true,
  });

const PARTS: FixtureDef[] = [
  ...['t1', 't2', 't3', 't4', 't5', 't7'].map((r) => hangingLamp(`uc2_lamp_${r}`)),
  shyRoot('uc2_root_1', 60),
  // Whoever is leaving is let out, light or none.
  shyRoot('uc2_root_2', 34, [0, -1]),
  shyRoot('uc2_root_3', 34, [0, -1]),
  shyRoot('uc2_root_4', 48, [0, -1]),
  flame('uc2_flame_low'),
  flame('uc2_flame_high'),
  flame('uc2_flame_fed'),
  spring('uc2_spring'),
  spring('uc2_spring_far'),
  thirstyRoot('uc2_reach', 36, 6, 1),
  lever('uc2_sluice', { sprite: 'prop.uc_sluice', latch: true }),
  fedRoot('uc2_fed', 'uc2_sluice', 9, 3),
  ...[1, 2, 3, 4, 5].map(bowl),
  skilled('uc2_channel', 'farming', 35, {
    sprite: 'prop.uc_channel',
    perVisit: true,
    dungeon: ID,
  }),
  gate('uc2_root_deep', undefined, {
    sprite: 'prop.uc_root_gate',
    flagGate: 'cleared:boss.taproot',
  }),
  ...tucked(
    ID,
    'hollow',
    { items: [{ item: 'item.moonwort', qty: 5 }], coin: 300 },
    { skill: 'skill.taming', points: 40 },
  ),
  strongbox(ID, 2, 40, { items: [{ item: 'item.larch_plank', qty: 4 }], coin: 260 }),
  ...liftParts(2),
  reading('uc2_board_first', 'board'),
  reading('uc2_board_bed', 'board'),
  chest(ID, 'uc2_chest_spring', { items: [{ item: 'item.moonwort', qty: 3 }], coin: 160 }),
  chest(ID, 'uc2_chest_hollow', { items: [{ item: 'item.larch_plank', qty: 5 }], coin: 140 }),
  chest(
    ID,
    'uc2_chest_boss',
    { items: [{ item: 'item.rootwalkers', qty: 1 }], coin: 320 },
    { needsFlag: 'cleared:boss.taproot' },
  ),
];

/** The Taproots. Their mouth is the stair at the bottom of the Cellars. */
export const TAPROOTS = defineDungeon({
  id: ID,
  prefix: 'uc2',
  origin: TAPROOTS_ORIGIN,
  theme: 'uc2',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: CELLARS_STAIR,
    exit: M.at('t1', 'X'),
    kind: 'fixture.uc2_mouth',
    exitKind: 'fixture.uc2_exit',
    more: stairDown(2),
  },
  doors: [liftDoor(2, 't7', M.at('t7', 'Y'))],
  def: {
    skills: ['skill.farming'],
    entrance: 't1',
    boss: 'boss.taproot',
    region: 'undercroft',
    estMinutes: 50,
  },
  parts: PARTS,
});

export const TAPROOTS_STAIR = TAPROOTS.regionTile('t7', M.at('t7', 'Z'));
export const TAPROOTS_STONE = TAPROOTS.regionTile('t7', M.at('t7', 'w'));
