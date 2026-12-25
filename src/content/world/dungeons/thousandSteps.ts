/**
 * The Thousand Steps (POW-M9-05 part A, regions/06-frostspine section 8): a climb up the inside of a
 * hollow peak. Idea: wind on a beat. It pushes you off a wall, or carries you over a drop. Twist:
 * shutters let you choose where it blows.
 *
 * - The foot (teach): the wind comes down the stair, and there are stones to stand behind.
 * - The first flight: a wall of holds with a ledge halfway. Climb between two breaths.
 * - The shutter hall: the hub. One wind and two shutters. With one open it carries you to that side.
 * - The second flight: here the wind blows up the wall, and helps.
 * - The crown (boss): the Ram King butts and charges. Get him to charge the pillars. Without a fight:
 *   turn the glass at the foot of the wall and beat him to the bell on top (Athletics 50), and he bows.
 * - The lowest cellar (return secret): with both shutters open the wind goes nowhere but up the middle
 *   of the shaft. Whoever steps into it comes down where no stair goes.
 *
 * Rooms sit from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, lever, reading, skilled, wind, windbreak } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.thousand_steps';
export const THOUSAND_STEPS_ORIGIN = { x: 7 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The foot (teach): five wide, and the wind down all of it.
  t1: [
    '################',
    '#######A########',
    '######...#######',
    '#####w....######',
    '#####.....######',
    '#####b...b######',
    '#####.....######',
    '#####..b..######',
    '#####.....######',
    '#####b...b######',
    '#####.....######',
    '#####.....######',
    '#####.....######',
    '####........####',
    '###....n.....###',
    '###Y........####',
    '#######X########',
    '################',
  ],
  // The first flight: holds, a ledge out of the wind, and holds again.
  t2: [
    '################',
    '#######B########',
    '####........####',
    '####........####',
    '######uHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '####........####',
    '####r.......####',
    '######vHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '####........####',
    '###..k.......###',
    '####........####',
    '#######A########',
    '################',
  ],
  // The shutter hall: a drop between the near side and the three landings on the far one.
  t3: [
    '########################',
    '####C##############D####',
    '###......##...#####.####',
    '###......##.Z.#####g####',
    '###c.....##...##....d.##',
    '###......##...##......##',
    '##____________________##',
    '##____________________##',
    '##____________________##',
    '##____________________##',
    '##____________________##',
    '##.p.......s.......q..##',
    '##....................##',
    '##......k..........k..##',
    '##.....x...n...y......##',
    '###..................###',
    '#####.....r........#####',
    '###########B############',
    '########################',
  ],
  // The second flight: nine up without a ledge, and the wind at your back.
  t4: [
    '################',
    '####........####',
    '####.v....h.####',
    '####........####',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######HHH#######',
    '######uHH#######',
    '####........####',
    '###..k....k..###',
    '####........####',
    '#######C########',
    '################',
  ],
  // The crown: six pillars, the glass at the foot of the wall, and the bell on top of it.
  t5: [
    '##########################',
    '#########..b...###########',
    '#########......###########',
    '###########uHH############',
    '###########HHH############',
    '###########HHH############',
    '###########HHH############',
    '#####................#####',
    '###....................###',
    '##.....O........O.......##',
    '##......................##',
    '##......................##',
    '##....O.....w......O....##',
    '##......................##',
    '##......................##',
    '##.....O........O.......##',
    '###..........s.........###',
    '#####..h.........n...#####',
    '############D###F#########',
    '##########################',
  ],
  // The lowest cellar: the bottom of the shaft, and what has blown down it.
  t6: [
    '############',
    '####.Z.#####',
    '###.....####',
    '##..o....###',
    '##.......h##',
    '###......###',
    '#####.Y#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.ts_${n}`;
const LEOPARD = 'spawner.fsd_snow_leopard';

const SPECS: readonly RoomSpec[] = [
  {
    id: 't1',
    col: 0,
    row: 0,
    ...M.size('t1'),
    keys: { w: k('wind_foot'), b: k('stone'), n: k('board_foot') },
  },
  {
    id: 't2',
    col: 1,
    row: 0,
    ...M.size('t2'),
    keys: {
      u: 'climb@fixture.ts_wind_2a',
      v: 'climb@fixture.ts_wind_2b',
      r: 'fixture.rest_point',
      k: 'spawner.fsd_cairnling',
    },
  },
  {
    id: 't3',
    col: 2,
    row: 0,
    ...M.size('t3'),
    keys: {
      p: k('over_west'),
      q: k('over_east'),
      s: k('over_middle'),
      c: k('back_west'),
      d: k('back_east'),
      x: k('shutter_west'),
      y: k('shutter_east'),
      g: k('crown_bar'),
      n: k('board_shutters'),
      k: 'spawner.fsd_cairnling',
      r: 'fixture.rest_point',
    },
  },
  {
    id: 't4',
    col: 0,
    row: 1,
    ...M.size('t4'),
    keys: {
      u: 'climb@fixture.ts_wind_4',
      v: k('crown_lever'),
      h: k('chest_flight'),
      k: LEOPARD,
    },
  },
  {
    id: 't5',
    col: 1,
    row: 1,
    ...M.size('t5'),
    keys: {
      u: 'climb@fixture.ts_wind_5',
      w: 'spawner.ts_ram_king',
      s: k('glass'),
      b: k('crown_bell'),
      n: k('board_crown'),
      h: k('chest_boss'),
    },
  },
  { id: 't6', col: 2, row: 1, ...M.size('t6'), keys: { h: k('chest_cellar'), o: 'fallenstone' } },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('t1', 't2', 'A'), kind: 'open' },
  { ...M.join('t2', 't3', 'B'), kind: 'open' },
  { ...M.join('t3', 't4', 'C'), kind: 'open' },
  { ...M.join('t3', 't5', 'D'), kind: 'open' },
  // Down the shaft, and out by the foot of the stair.
  { ...M.join('t3', 't6', 'Z'), kind: 'oneWay' },
  { ...M.join('t6', 't1', 'Y'), kind: 'shortcut' },
  { from: 't5', to: 't1', at: M.at('t5', 'F'), arrive: M.at('t1', 'Y'), kind: 'shortcut' },
];

/** Over the drop: seven tiles north on the breath, and seven back on the one after. */
const OVER = 7;
const WEST = k('shutter_west');
const EAST = k('shutter_east');

const PARTS: FixtureDef[] = [
  wind('ts_wind_foot', { dir: 4, w: 5, h: 10 }),
  windbreak('ts_stone'),
  wind('ts_wind_2a', { dir: 4, w: 3, h: 5 }),
  wind('ts_wind_2b', { dir: 4, w: 3, h: 5, phase: 90 }),
  wind('ts_wind_4', { dir: 0, w: 3, h: 1 }),
  wind('ts_wind_5', { dir: 4, w: 3, h: 4 }),
  lever('ts_shutter_west'),
  lever('ts_shutter_east'),
  wind('ts_over_west', {
    dir: 0,
    w: 3,
    h: 2,
    crossing: { dx: 1, dy: -OVER },
    shutters: { [WEST]: true, [EAST]: false },
  }),
  wind('ts_over_east', {
    dir: 0,
    w: 3,
    h: 2,
    crossing: { dx: -2, dy: -OVER },
    shutters: { [WEST]: false, [EAST]: true },
  }),
  wind('ts_over_middle', {
    dir: 0,
    w: 3,
    h: 2,
    crossing: { dx: 0, dy: -OVER },
    shutters: { [WEST]: true, [EAST]: true },
  }),
  // The way back needs no shutter: it is only the wind coming down again.
  wind('ts_back_west', { dir: 4, w: 2, h: 2, phase: 90, crossing: { dx: 0, dy: OVER } }),
  wind('ts_back_east', { dir: 4, w: 2, h: 2, phase: 90, crossing: { dx: 0, dy: OVER } }),
  lever('ts_crown_lever', { latch: true }),
  gate('ts_crown_bar', 'ts_crown_lever'),
  // The race: the glass runs, and the bell only counts while it does.
  lever('ts_glass', { sprite: 'prop.fs_glass', runs: 30 * 14, dungeon: ID, perVisit: true }),
  skilled('ts_crown_bell', 'athletics', 50, {
    sprite: 'prop.dg_bell',
    race: k('glass'),
    dungeon: ID,
    perVisit: true,
  }),
  reading('ts_board_foot', 'stone'),
  reading('ts_board_shutters', 'board'),
  reading('ts_board_crown', 'mural'),
  chest(ID, 'ts_chest_flight', { items: [{ item: 'item.ice_rope', qty: 2 }], coin: 170 }),
  chest(ID, 'ts_chest_cellar', { items: [{ item: 'item.moonstone', qty: 4 }], coin: 360 }),
  chest(
    ID,
    'ts_chest_boss',
    {
      items: [
        { item: 'item.froststeel_ingot', qty: 3 },
        { item: 'item.essence_gale_high', qty: 2 },
      ],
      coin: 460,
    },
    { needsFlag: 'cleared:boss.ram_king' },
  ),
];

/** The Thousand Steps, its mouth the gate at the foot of the hollow peak. */
export function thousandStepsAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'ts',
    origin: THOUSAND_STEPS_ORIGIN,
    theme: 'thousand',
    keys: { H: 'climb@' },
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('t1', 'X'),
      kind: 'fixture.ts_mouth',
      exitKind: 'fixture.ts_exit',
    },
    def: {
      skills: ['skill.athletics'],
      entrance: 't1',
      boss: 'boss.ram_king',
      region: 'frostspine',
      estMinutes: 30,
    },
    parts: PARTS,
  });
}
