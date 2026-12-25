/**
 * Undersnow (POW-M9-05 part A, regions/06-frostspine section 8): a village an avalanche buried long
 * ago, its lanes roofed with ice. Idea: warmth, house by house. Light a hearth and that house is safe,
 * then cross the frozen lane to the next. Twist: a drift can be dug through for a shorter way, but a
 * loud dig brings the roof down.
 *
 * - The first house (teach): down the chimney, and a hearth laid ready.
 * - The first lane: the long way round, or through the drift.
 * - The bakery: the hub. Its flue runs to the two houses either side, and thaws the hall's doors.
 * - The loft house and the smithy: a hearth in each. The smithy's stands behind ice, and a basket of
 *   coals on runners is the quiet way through it.
 * - The hall (boss): the Hearthless goes round putting out your fires. It is weakest beside one that
 *   burns. Without a fight: cook the meal still waiting on its table (Cooking 50), and it sits down.
 * - The schoolhouse (return secret): its bell hangs behind a drift too deep for anyone but a real
 *   digger (Delving 60).
 *
 * Every room is cold (`chill`). Rooms sit from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { basket, chest, crack, drift, gate, hearth, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.undersnow';
export const UNDERSNOW_ORIGIN = { x: 3 * 32, y: 12 * 32 } as const;

/** Points a second on the cold gauge: in a house with its fire out, and out in a lane. */
const HOUSE = 24;
const LANE = 80;

const M = roomMaps({
  // The first house (teach): the way in is the chimney, and the way on is the street door.
  u1: [
    '##############',
    '#####.X.######',
    '####.....#####',
    '###.......b###',
    '##..n......###',
    '##.....q....##',
    '##..........##',
    '##t.........##',
    '###........###',
    '#####....#####',
    '######A#######',
    '##############',
  ],
  // The first lane: down, along and up again, or straight through the drift. A bell rope in the corner.
  u2: [
    '####################',
    '####A###############',
    '##------###------###',
    '##,,-,,-###-,,-,-###',
    '##--,--,###,-----###',
    '##,-,,--###--,,--###',
    '##-,---,-d--,-,--B##',
    '##--,,--###,--,--###',
    '##,--k--###--,,-,###',
    '##--,,--###,-k--,###',
    '##,-,--------,,--###',
    '###--,,-,-,---,#####',
    '#ye-,--,--,,--x-G###',
    '##,--#####--,#######',
    '####################',
  ],
  // The bakery: the hub, its ovens cold. The hall's doors are frozen shut across the passage east.
  u3: [
    '####################',
    '########C###########',
    '####.........#######',
    '###..o.....o..######',
    '##......q...k..#####',
    '#B.............g..E#',
    '##......r......#####',
    '###..o..n..o..######',
    '####.........#######',
    '########D###########',
    '####################',
  ],
  // The loft house, across a second lane.
  u4: [
    '##################',
    '#####........#####',
    '####..o.q..o..####',
    '###............###',
    '####.n........####',
    '########.#########',
    '##--,,------,-,-##',
    '##,,--,,-,-,,-,,##',
    '##--####d####---##',
    '##,-####-####,--##',
    '##--,k--,--,-k--##',
    '##,,----,,--,-,-##',
    '####--,---,--#####',
    '########C#########',
    '##################',
  ],
  // The smithy: its hearth is walled in with ice. Coals, on runners, will see to that.
  u5: [
    '##################',
    '########D#########',
    '##--,-,,--,--,-###',
    '##,,--k-,,-k,,-###',
    '##-,,---,--,,--###',
    '########-#########',
    '###..........#####',
    '###.....a....#.h##',
    '###..........i..##',
    '##...c.......#.q##',
    '##..........######',
    '###.....z..#######',
    '##################',
  ],
  // The hall: four hearths, and a table laid for a supper nobody came to.
  u6: [
    '##########################',
    '######..............######',
    '####...o.o..m..o.o....####',
    '###....................###',
    '##..q................p..##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##......................##',
    '#E..........w...........##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##..s................t..##',
    '###....................###',
    '####........n.........####',
    '######....h.........######',
    '##########################',
  ],
  // The schoolhouse: benches in rows, and a stove with the wood still stacked beside it.
  u7: [
    '##############',
    '####..n...####',
    '###........###',
    '##..e.ee.e..##',
    '#G..........##',
    '##..e.ee.e.h##',
    '###...q....###',
    '####......####',
    '##############',
  ],
});

const k = (n: string): string => `fixture.us_${n}`;
const CANDLE = 'spawner.fsd_cold_candle';
const PILGRIM = 'spawner.fsd_frozen_pilgrim';

const SPECS: readonly RoomSpec[] = [
  {
    id: 'u1',
    col: 0,
    row: 0,
    ...M.size('u1'),
    keys: { q: k('hearth_1'), n: k('board_house'), b: 'bunk', t: 'table' },
    extra: { chill: HOUSE },
  },
  {
    id: 'u2',
    col: 1,
    row: 0,
    ...M.size('u2'),
    keys: {
      d: k('drift_1'),
      e: k('drift_bell'),
      y: k('bell'),
      x: k('school_gate'),
      k: CANDLE,
    },
    extra: { chill: LANE },
  },
  {
    id: 'u3',
    col: 2,
    row: 0,
    ...M.size('u3'),
    keys: {
      q: k('hearth_3'),
      g: k('hall_door'),
      n: k('board_bakery'),
      r: 'fixture.rest_point',
      o: 'sacks',
      k: CANDLE,
    },
    extra: { chill: HOUSE },
  },
  {
    id: 'u4',
    col: 3,
    row: 0,
    ...M.size('u4'),
    keys: { q: k('hearth_4'), d: k('drift_2'), n: k('chest_loft'), o: 'shelf', k: CANDLE },
    extra: { chill: LANE },
  },
  {
    id: 'u5',
    col: 2,
    row: 1,
    ...M.size('u5'),
    keys: {
      q: k('hearth_5'),
      i: k('ice'),
      c: k('coals'),
      z: 'fixture.reset_post',
      h: k('chest_smithy'),
      a: 'cog',
      k: PILGRIM,
    },
    extra: { chill: LANE, reset: true },
  },
  {
    id: 'u6',
    col: 3,
    row: 1,
    ...M.size('u6'),
    keys: {
      q: k('fire_1'),
      p: k('fire_2'),
      s: k('fire_3'),
      t: k('fire_4'),
      m: k('supper'),
      n: k('board_hall'),
      o: 'table',
      w: 'spawner.us_hearthless',
      h: k('chest_boss'),
    },
    extra: { chill: HOUSE * 2 },
  },
  {
    id: 'u7',
    col: 1,
    row: 1,
    ...M.size('u7'),
    keys: { q: k('hearth_7'), e: 'pew', n: k('board_school'), h: k('chest_school') },
    extra: { chill: HOUSE },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('u1', 'u2', 'A'), kind: 'open' },
  { ...M.join('u2', 'u3', 'B'), kind: 'open' },
  { ...M.join('u3', 'u4', 'C'), kind: 'open' },
  { ...M.join('u3', 'u5', 'D'), kind: 'open' },
  { ...M.join('u3', 'u6', 'E'), kind: 'open' },
  { ...M.join('u2', 'u7', 'G'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  ...['1', '3', '4', '5', '7'].map((n) => hearth(`us_hearth_${n}`, 6)),
  ...['1', '2', '3', '4'].map((n) => hearth(`us_fire_${n}`, 4, { latch: false })),
  drift('us_drift_1', 30),
  drift('us_drift_2', 40),
  // Behind this one hangs the school's bell. No blow does it: it wants a digger.
  drift('us_drift_bell', 60, null),
  lever('us_bell', { latch: true, sprite: 'prop.dg_bell' }),
  gate('us_school_gate', 'us_bell'),
  // Both houses' fires feed the bakery's flue, and the flue thaws the hall's doors.
  gate('us_hall_door', undefined, { allOn: [k('hearth_4'), k('hearth_5')] }),
  basket('us_coals', `${ID}.u5`, 'us_ice'),
  {
    ...crack('us_ice', ['ember', 'heavy', 'stone'], '_ice'),
    falls: { radius: 70, pct: 22, cold: 420 },
  },
  reading('us_board_house', 'board'),
  reading('us_board_bakery', 'board'),
  reading('us_board_hall', 'ledger'),
  reading('us_board_school', 'board'),
  skilled('us_supper', 'cooking', 50, { sprite: 'prop.fs_supper' }),
  chest(ID, 'us_chest_loft', { items: [{ item: 'item.snow_wool', qty: 6 }], coin: 150 }),
  chest(ID, 'us_chest_smithy', { items: [{ item: 'item.rime_ore', qty: 6 }], coin: 170 }),
  chest(ID, 'us_chest_school', { items: [{ item: 'item.blue_topaz', qty: 4 }], coin: 360 }),
  chest(
    ID,
    'us_chest_boss',
    {
      items: [
        { item: 'item.froststeel_ingot', qty: 3 },
        { item: 'item.essence_ember_high', qty: 2 },
      ],
      coin: 460,
    },
    { needsFlag: 'cleared:boss.hearthless' },
  ),
];

/** Undersnow, its mouth the one chimney still clear of the snow. */
export function undersnowAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'us',
    origin: UNDERSNOW_ORIGIN,
    theme: 'undersnow',
    keys: { '-': 'trod@', ',': 'snow@' },
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('u1', 'X'),
      kind: 'fixture.us_mouth',
      exitKind: 'fixture.us_exit',
    },
    def: {
      skills: ['skill.delving', 'skill.cooking'],
      entrance: 'u1',
      boss: 'boss.hearthless',
      region: 'frostspine',
      estMinutes: 35,
    },
    parts: PARTS,
  });
}
