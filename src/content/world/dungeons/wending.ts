/**
 * The Wending (regions/02-whisperwood section 8): a cave where fog pools in the low rooms. The idea
 * is finding the way. The dark rooms loop back on each other, and a waylight lit in one makes it
 * known for good. The fog lifts and falls on the tide's clock, and a chain in the hall and another
 * past the fog wall hold it where it is wanted. Boss: the Mothwife, in the dark, with four braziers.
 *
 *   w1 --- w2 --- w3 --- w5 (boss) --> w1
 *    \_____/  \    |  \
 *              w4 _/   w6 (while the fog is down)
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, lever, reading, torch, waylight } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.wending';
export const WENDING_ORIGIN = { x: 0, y: 12 * 32 } as const;

const M = roomMaps({
  // The last of the daylight. Two ways lead in, and one of them only comes back.
  w1: [
    '#############',
    '##W.##.A.####',
    '##..##...####',
    '#...........#',
    '#..k.....k..#',
    '#...........#',
    '#..O..s..O..#',
    '#..........Z#',
    '##.........##',
    '#...........#',
    '##.r.....O.##',
    '####..X..####',
    '#############',
  ],
  // The ring: every side looks alike until the lamp is lit.
  w2: [
    '#############',
    '#####.C.#####',
    '###..g.g..###',
    '##.........##',
    '#..###.###..#',
    '#..#.....#..#',
    '#..........g#',
    '#W....h....B#',
    '#..........g#',
    '#..#.....#..#',
    '#..###.###..#',
    '##.....h...##',
    '###..l....###',
    '#####.A.#####',
    '#############',
  ],
  // The fog wall. Past the first bank hangs the chain that lays the others.
  w3: [
    '#############',
    '#.H.####..G.#',
    '#...####....#',
    '##q######q###',
    '##.......k.##',
    '#.....n.....#',
    '#...h...h...#',
    '##.........##',
    '######p######',
    '######.######',
    '##.........##',
    '#...O...O...#',
    '#..l....k...#',
    '#B..........#',
    '##.........##',
    '#####.E.#####',
    '#############',
  ],
  // The hall, and the well the fog comes up from.
  w4: [
    '#############',
    '#####.E.#####',
    '##.........##',
    '#..O.....O..#',
    '#....___....#',
    '#.k._____...#',
    '#...__n__...#',
    '#...__.__...#',
    '#..Os....O..#',
    '##.......k.##',
    '#..c.....r..#',
    '#####.C.#####',
    '#############',
  ],
  // The Mothwife's hollow.
  w5: [
    '#################',
    '#######.Z.#######',
    '####....c....####',
    '###...........###',
    '##..b.......b..##',
    '#...............#',
    '#...............#',
    '#g..............#',
    '#.......e.......#',
    '#..............g#',
    '#...............#',
    '#...............#',
    '##..b.......b..##',
    '###...........###',
    '####g........####',
    '#######.G.#######',
    '#################',
  ],
  // Here only while the fog is down.
  w6: [
    '#########',
    '###...###',
    '##.gcg.##',
    '#.......#',
    '#..g.g.t#',
    '##.....##',
    '###.H.###',
    '#########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  {
    id: 'w1',
    col: 0,
    row: 0,
    ...M.size('w1'),
    keys: { k: 'spawner.wdg_rootling', s: 'fixture.wd_stone_way' },
    extra: { start: { x: 6, y: 9 } },
  },
  {
    id: 'w2',
    col: 1,
    row: 0,
    ...M.size('w2'),
    keys: { l: 'fixture.wd_light_ring' },
    extra: { dark: true },
  },
  {
    id: 'w3',
    col: 2,
    row: 0,
    ...M.size('w3'),
    keys: {
      k: 'spawner.wdg_rootling',
      l: 'fixture.wd_light_wall',
      n: 'fixture.wd_press',
      p: 'fixture.wd_fog_low',
      q: 'fixture.wd_fog_high',
    },
    extra: { dark: true },
  },
  {
    id: 'w4',
    col: 1,
    row: 1,
    ...M.size('w4'),
    keys: {
      k: 'spawner.wdg_rootling',
      n: 'fixture.wd_draw',
      s: 'fixture.wd_stone_well',
      c: 'fixture.wd_chest_hall',
    },
  },
  {
    id: 'w5',
    col: 2,
    row: 1,
    ...M.size('w5'),
    keys: { e: 'spawner.wd_mothwife', b: 'fixture.wd_brazier', c: 'fixture.wd_chest_boss' },
    extra: { dark: true },
  },
  {
    id: 'w6',
    col: 3,
    row: 0,
    ...M.size('w6'),
    keys: {
      c: 'fixture.wd_chest_secret',
      // A fragment slot, empty (WW-F05). Lore arrives in M10.
      t: 'marker.fragment.ww_f05',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('w1', 'w2', 'A'), kind: 'open' },
  // The false way: out of the ring's blind side and back to the start.
  { ...M.join('w1', 'w2', 'W'), kind: 'open' },
  { ...M.join('w2', 'w3', 'B'), kind: 'open' },
  { ...M.join('w2', 'w4', 'C'), kind: 'open' },
  // The loop: the hall comes out on the near side of the fog wall.
  { ...M.join('w3', 'w4', 'E'), kind: 'open' },
  { ...M.join('w3', 'w5', 'G'), kind: 'open' },
  { ...M.join('w3', 'w6', 'H'), kind: 'open' },
  { ...M.join('w5', 'w1', 'Z'), kind: 'shortcut' },
];

const FOG = 'prop.dg_gate_fog';

export const wendingAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'wd',
    origin: WENDING_ORIGIN,
    theme: 'wending',
    keys: { h: 'spawner.wdg_hush_bat', g: 'agaric', r: 'fixture.rest_point' },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('w1', 'X'),
      kind: 'fixture.wd_mouth',
      exitKind: 'fixture.wd_exit',
    },
    def: {
      skills: [],
      entrance: 'w1',
      boss: 'boss.mothwife',
      region: 'whisperwood',
      estMinutes: 30,
    },
    parts: [
      reading('wd_stone_way', 'stone'),
      reading('wd_stone_well', 'stone'),
      waylight('wd_light_ring'),
      waylight('wd_light_wall'),
      lever('wd_draw'),
      lever('wd_press'),
      gate('wd_fog_low', undefined, { tide: 'low', tideHold: 'fixture.wd_draw', sprite: FOG }),
      gate('wd_fog_high', undefined, { tide: 'high', tideHold: 'fixture.wd_press', sprite: FOG }),
      torch('wd_brazier'),
      chest(ID, 'wd_chest_hall', { items: [{ item: 'item.lantern_oil', qty: 2 }], coin: 60 }),
      chest(
        ID,
        'wd_chest_boss',
        {
          items: [
            { item: 'item.silk_floss', qty: 4 },
            { item: 'item.spark_dust', qty: 2 },
          ],
          coin: 160,
        },
        { needsFlag: 'cleared:boss.mothwife' },
      ),
      chest(ID, 'wd_chest_secret', { items: [{ item: 'item.potion_focus', qty: 2 }], coin: 90 }),
    ],
  });
